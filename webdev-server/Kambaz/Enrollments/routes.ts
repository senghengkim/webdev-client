import type { Express, Request, Response } from "express";
import type { Database } from "../Database";
import EnrollmentsDao from "./dao";

export default function EnrollmentRoutes(app: Express, db: Database) {
    const dao = EnrollmentsDao(db);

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

    const findAllEnrollments = (req: Request, res: Response) => {
        res.json(dao.findAllEnrollments());
    };
    const findEnrollmentsForUser = (req: Request<{ uid: string }>, res: Response) => {
        const userId = resolveUserId(req, res);
        if (!userId) return;
        res.json(dao.findEnrollmentsForUser(userId));
    };
    const enrollUserInCourse = (req: Request<{ uid: string; cid: string }>, res: Response) => {
        const userId = resolveUserId(req, res);
        if (!userId) return;
        res.json(dao.enrollUserInCourse(userId, req.params.cid));
    };
    const unenrollUserFromCourse = (req: Request<{ uid: string; cid: string }>, res: Response) => {
        const userId = resolveUserId(req, res);
        if (!userId) return;
        dao.unenrollUserFromCourse(userId, req.params.cid);
        res.sendStatus(200);
    };

    app.get("/api/enrollments", findAllEnrollments);
    app.get("/api/users/:uid/enrollments", findEnrollmentsForUser);
    app.post("/api/users/:uid/courses/:cid", enrollUserInCourse);
    app.delete("/api/users/:uid/courses/:cid", unenrollUserFromCourse);
}
