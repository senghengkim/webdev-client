import type { Express, Request, Response } from "express";
import mongoose from "mongoose";
import QuizzesDao, { type Quiz } from "./dao";
import AttemptsDao from "../Attempts/dao";
import CoursesDao from "../Courses/dao";
import requireRole, { FACULTY_ROLES, isFaculty } from "../requireRole";
import { canSeeCourseQuizzes, loadQuizForUser, toListItem, toStudentQuiz } from "./access";

// The quiz REST API. Every route needs a signed-in user; only faculty/admins may change quizzes.
// Students get published quizzes only, and never the answer key.
export default function QuizRoutes(app: Express) {
    const dao = QuizzesDao();
    const attemptsDao = AttemptsDao();
    const coursesDao = CoursesDao();
    const signedIn = requireRole(); // 401 if nobody is signed in
    const facultyOnly = requireRole(...FACULTY_ROLES); // 401 signed out, 403 students

    // A bad value (e.g. quizType "ESSAY", negative points) makes Mongoose throw a ValidationError or
    // CastError. Answer 400 with the reason instead of crashing the request.
    const sendIfInvalid = (e: unknown, res: Response) => {
        if (e instanceof mongoose.Error.ValidationError || e instanceof mongoose.Error.CastError) {
            res.status(400).json({ message: e.message });
            return true;
        }
        return false;
    };

    // GET /api/courses/:cid/quizzes -> the Quiz List.
    // Faculty see every quiz; students see only published ones. Either way: no questions, no access code.
    const findQuizzesForCourse = async (req: Request<{ cid: string }>, res: Response) => {
        const { cid } = req.params;
        if (!(await canSeeCourseQuizzes(req, cid))) {
            res.status(403).json({ message: "You are not enrolled in this course." });
            return;
        }
        const quizzes = await dao.findQuizzesForCourse(cid);
        const visible = isFaculty(req.session["currentUser"]) ? quizzes : quizzes.filter((q) => q.published);
        res.json(visible.map(toListItem));
    };

    // POST /api/courses/:cid/quizzes -> "+ Quiz": a new quiz with all the defaults (faculty only).
    const createQuizForCourse = async (req: Request<{ cid: string }, any, Partial<Quiz>>, res: Response) => {
        const { cid } = req.params;
        if (!(await coursesDao.findCourseById(cid))) {
            res.status(404).json({ message: `Course ${cid} not found` });
            return;
        }
        try {
            const quiz = await dao.createQuiz(cid, req.body ?? {});
            res.json(quiz);
        } catch (e) {
            if (!sendIfInvalid(e, res)) throw e;
        }
    };

    // GET /api/quizzes/:qid -> one quiz. Faculty: the whole document (to edit it).
    // Students: only if published and enrolled, with the answers and access code removed.
    const findQuizById = async (req: Request<{ qid: string }>, res: Response) => {
        const quiz = await loadQuizForUser(req, res, req.params.qid);
        if (!quiz) return; // loadQuizForUser already sent 404/403
        res.json(isFaculty(req.session["currentUser"]) ? quiz : toStudentQuiz(quiz));
    };

    // Shared by "Save" and "Publish": apply the changes, then send back the saved quiz.
    const saveQuiz = async (quizId: string, updates: Partial<Quiz>, res: Response) => {
        let status;
        try {
            status = await dao.updateQuiz(quizId, updates);
        } catch (e) {
            if (sendIfInvalid(e, res)) return;
            throw e;
        }
        if (status.matchedCount === 0) {
            res.status(404).json({ message: `Quiz ${quizId} not found` });
            return;
        }
        res.json(await dao.findQuizById(quizId));
    };

    // PUT /api/quizzes/:qid -> Save in the quiz editor (details and/or questions). Faculty only.
    const updateQuiz = async (req: Request<{ qid: string }, any, Partial<Quiz>>, res: Response) => {
        // The URL decides which quiz changes; a quiz can't be moved to another course, and its
        // points are always computed from its questions, never typed in.
        const { _id, course, points, ...updates } = req.body ?? {};
        await saveQuiz(req.params.qid, updates, res);
    };

    // PUT /api/quizzes/:qid/publish  body { published: true | false } -> the 🚫/✅ toggle. Faculty only.
    const publishQuiz = async (req: Request<{ qid: string }, any, { published?: boolean }>, res: Response) => {
        await saveQuiz(req.params.qid, { published: req.body?.published === true }, res);
    };

    // DELETE /api/quizzes/:qid -> remove the quiz and every attempt at it. Faculty only.
    const deleteQuiz = async (req: Request<{ qid: string }>, res: Response) => {
        const status = await dao.deleteQuiz(req.params.qid);
        if (status.deletedCount === 0) {
            res.status(404).json({ message: `Quiz ${req.params.qid} not found` });
            return;
        }
        await attemptsDao.deleteAttemptsForQuiz(req.params.qid);
        res.json(status);
    };

    // POST /api/quizzes/:qid/copy  body { courseId } -> copy a quiz into a course (this one or another).
    // Faculty only. Returns the copy: new id, same settings and questions, unpublished.
    const copyQuiz = async (req: Request<{ qid: string }, any, { courseId?: string }>, res: Response) => {
        const original = await dao.findQuizById(req.params.qid);
        if (!original) {
            res.status(404).json({ message: `Quiz ${req.params.qid} not found` });
            return;
        }
        const courseId = req.body?.courseId || original.course; // no course picked -> same course
        if (!(await coursesDao.findCourseById(courseId))) {
            res.status(404).json({ message: `Course ${courseId} not found` });
            return;
        }
        try {
            res.json(await dao.copyQuiz(original, courseId));
        } catch (e) {
            if (!sendIfInvalid(e, res)) throw e;
        }
    };

    // In each line below Express runs the functions left to right: the guard first, and only if it
    // lets the request through (calls next()) does the real handler run.
    app.get("/api/courses/:cid/quizzes", signedIn, findQuizzesForCourse);
    app.post("/api/courses/:cid/quizzes", facultyOnly, createQuizForCourse);
    app.get("/api/quizzes/:qid", signedIn, findQuizById);
    app.put("/api/quizzes/:qid", facultyOnly, updateQuiz);
    app.put("/api/quizzes/:qid/publish", facultyOnly, publishQuiz);
    app.post("/api/quizzes/:qid/copy", facultyOnly, copyQuiz);
    app.delete("/api/quizzes/:qid", facultyOnly, deleteQuiz);
}
