import type { Express, Request, Response } from "express";
import AttemptsDao, { type Attempt } from "./dao";
import type { Quiz } from "../Quizzes/dao";
import requireRole from "../requireRole";
import { gradeQuiz, answerKey, type SubmittedAnswers } from "../Quizzes/grade";
import { canSeeCourseQuizzes, loadQuizForUser } from "../Quizzes/access";

// How many times this quiz may be taken.
const attemptsAllowed = (quiz: Quiz) => (quiz.multipleAttempts ? Math.max(1, quiz.howManyAttempts || 1) : 1);

// Whether the student may see the right answers now, following the quiz's "Show Correct Answers" setting.
function canRevealAnswers(quiz: Quiz, attemptsUsed: number) {
    switch (quiz.showCorrectAnswers) {
        case "IMMEDIATELY":
            return true;
        case "AFTER_LAST_ATTEMPT":
            return attemptsUsed >= attemptsAllowed(quiz);
        case "AFTER_DUE_DATE":
            return !!quiz.dueDate && Date.now() > new Date(quiz.dueDate).getTime();
        default: // "NEVER"
            return false;
    }
}

// The response for "submit" and "latest": the attempt (with which answers were right/wrong and the
// score), how many attempts are used/allowed, and the answer key only when the quiz allows it.
function attemptResponse(quiz: Quiz, attempt: Attempt | null, attemptsUsed: number) {
    return {
        attempt,
        attemptsUsed,
        attemptsAllowed: attemptsAllowed(quiz),
        answerKey: attempt && canRevealAnswers(quiz, attemptsUsed) ? answerKey(quiz) : null,
    };
}

export default function AttemptRoutes(app: Express) {
    const dao = AttemptsDao();
    const signedIn = requireRole();
    const studentsOnly = requireRole("STUDENT"); // faculty use Preview, which is never saved

    // POST /api/quizzes/:qid/attempts   body { answers: { [questionId]: answer }, accessCode? }
    // A student submits a quiz. The server checks every rule, grades it, and saves the attempt.
    const submitAttempt = async (
        req: Request<{ qid: string }, any, { answers?: SubmittedAnswers; accessCode?: string }>,
        res: Response
    ) => {
        const user = req.session["currentUser"];
        // 1. The quiz must exist, be published, and be in a course the student is enrolled in.
        const quiz = await loadQuizForUser(req, res, req.params.qid);
        if (!quiz) return;
        // 2. It must be open: after "Available from" and before "Until" (when those are set).
        const now = Date.now();
        if (quiz.availableDate && now < new Date(quiz.availableDate).getTime()) {
            res.status(403).json({ message: "This quiz is not available yet." });
            return;
        }
        if (quiz.untilDate && now > new Date(quiz.untilDate).getTime()) {
            res.status(403).json({ message: "This quiz is closed." });
            return;
        }
        // 3. The access code must match, if the quiz has one.
        if (quiz.accessCode && req.body?.accessCode !== quiz.accessCode) {
            res.status(403).json({ message: "Wrong access code." });
            return;
        }
        // 4. The student must have attempts left.
        const used = await dao.countAttempts(quiz._id, user._id);
        if (used >= attemptsAllowed(quiz)) {
            res.status(403).json({ message: "No attempts left for this quiz." });
            return;
        }
        // 5. Grade on the server (the browser only sent answers) and save attempt number used + 1.
        const { answers, score, maxScore } = gradeQuiz(quiz, req.body?.answers ?? {});
        try {
            const saved = await dao.createAttempt({
                quiz: quiz._id,
                user: user._id, // from the session, never from the request
                course: quiz.course,
                attemptNumber: used + 1,
                answers,
                score,
                maxScore,
            });
            res.json(attemptResponse(quiz, saved.toObject() as Attempt, used + 1));
        } catch (e: any) {
            // Two submissions at the same moment both tried to be attempt "used + 1": the unique index
            // let only one in. Tell the second one to reload instead of saving a duplicate.
            if (e?.code === 11000) {
                res.status(409).json({ message: "This attempt was already submitted." });
                return;
            }
            throw e;
        }
    };

    // GET /api/quizzes/:qid/attempts/latest -> the signed-in user's last attempt (or null) + attempt counts.
    // Used by the Quiz Details page ("Start Quiz" / attempts left) and to show last answers and score.
    const findLatestAttempt = async (req: Request<{ qid: string }>, res: Response) => {
        const user = req.session["currentUser"];
        const quiz = await loadQuizForUser(req, res, req.params.qid);
        if (!quiz) return;
        const [attempt, used] = await Promise.all([
            dao.findLatestAttempt(quiz._id, user._id),
            dao.countAttempts(quiz._id, user._id),
        ]);
        res.json(attemptResponse(quiz, attempt, used));
    };

    // GET /api/courses/:cid/attempts/latest -> the signed-in user's latest score on every quiz in the
    // course (no answers), so the Quiz List can show "Score 8/10" next to each quiz in one request.
    const findLatestAttemptsForCourse = async (req: Request<{ cid: string }>, res: Response) => {
        if (!(await canSeeCourseQuizzes(req, req.params.cid))) {
            res.status(403).json({ message: "You are not enrolled in this course." });
            return;
        }
        res.json(await dao.findLatestAttemptsForCourse(req.params.cid, req.session["currentUser"]._id));
    };

    // POST /api/quizzes/:qid/access-code   body { accessCode }
    // Lets the Take Quiz page check the code BEFORE the student starts answering (instead of only
    // finding out at submit). The real code never leaves the server: the answer is just yes (200) or
    // no (403). Submitting checks the code again anyway.
    const checkAccessCode = async (
        req: Request<{ qid: string }, any, { accessCode?: string }>,
        res: Response
    ) => {
        const quiz = await loadQuizForUser(req, res, req.params.qid);
        if (!quiz) return;
        if (quiz.accessCode && req.body?.accessCode !== quiz.accessCode) {
            res.status(403).json({ message: "Wrong access code." });
            return;
        }
        res.json({ ok: true });
    };

    app.post("/api/quizzes/:qid/attempts", studentsOnly, submitAttempt);
    app.post("/api/quizzes/:qid/access-code", signedIn, checkAccessCode);
    app.get("/api/quizzes/:qid/attempts/latest", signedIn, findLatestAttempt);
    app.get("/api/courses/:cid/attempts/latest", signedIn, findLatestAttemptsForCourse);
}
