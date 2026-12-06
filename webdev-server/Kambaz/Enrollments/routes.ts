import type { Express, Request, Response } from "express";
import EnrollmentsDao from "./dao";
import CoursesDao from "../Courses/dao";
import { isFaculty } from "../requireRole";

// Enrollments now come from MongoDB. Same URLs as Chapter 5; each handler awaits the DAO.
export default function EnrollmentRoutes(app: Express) {
    const dao = EnrollmentsDao();
    // Used to refuse enrollments in courses that don't exist.
    const coursesDao = CoursesDao();

    // ":uid" may be "current", meaning the user signed in to this session.
    const resolveUserId = (req: Request<{ uid: string }>, res: Response) => {
        const { uid } = req.params;
        if (uid !== "current") return uid;
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return undefined;
        }
        return currentUser._id;
    };

    // Enrolling and unenrolling change who is in a course, so they need a signed-in user, and a
    // student may only change their own enrollments. Faculty and admins may enroll anyone
    // (the course People page adds people that way). Returns the user id to use, or undefined
    // after sending 401/403.
    const resolveEditableUserId = (req: Request<{ uid: string }>, res: Response) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.status(401).json({ message: "Sign in to enroll in courses." });
            return undefined;
        }
        const userId = req.params.uid === "current" ? currentUser._id : req.params.uid;
        if (userId !== currentUser._id && !isFaculty(currentUser)) {
            res.status(403).json({ message: "You can only change your own enrollments." });
            return undefined;
        }
        return userId;
    };

    // GET /api/enrollments: the Dashboard uses this for each card's Enroll/Unenroll button.
    const findAllEnrollments = async (req: Request, res: Response) => {
        res.json(await dao.findAllEnrollments());
    };
    // GET /api/users/:uid/enrollments
    const findEnrollmentsForUser = async (req: Request<{ uid: string }>, res: Response) => {
        const userId = resolveUserId(req, res);
        if (!userId) return;
        res.json(await dao.findEnrollmentsForUser(userId));
    };
    // POST /api/users/:uid/courses/:cid: inserts an enrollment document (or returns the existing one).
    const enrollUserInCourse = async (req: Request<{ uid: string; cid: string }>, res: Response) => {
        const userId = resolveEditableUserId(req, res);
        if (!userId) return;
        if (!(await coursesDao.findCourseById(req.params.cid))) {
            res.status(404).json({ message: `Course ${req.params.cid} not found` });
            return;
        }
        res.json(await dao.enrollUserInCourse(userId, req.params.cid));
    };
    // DELETE /api/users/:uid/courses/:cid: deletes that enrollment document.
    const unenrollUserFromCourse = async (
        req: Request<{ uid: string; cid: string }>,
        res: Response
    ) => {
        const userId = resolveEditableUserId(req, res);
        if (!userId) return;
        res.json(await dao.unenrollUserFromCourse(userId, req.params.cid));
    };

    app.get("/api/enrollments", findAllEnrollments);
    app.get("/api/users/:uid/enrollments", findEnrollmentsForUser);
    app.post("/api/users/:uid/courses/:cid", enrollUserInCourse);
    app.delete("/api/users/:uid/courses/:cid", unenrollUserFromCourse);
}
