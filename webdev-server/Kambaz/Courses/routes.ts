import type { Express, Request, Response } from "express";
import type { Database } from "../Database";
import CoursesDao, { type Course } from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function CourseRoutes(app: Express, db: Database) {
    const dao = CoursesDao(db);
    const enrollmentsDao = EnrollmentsDao(db);

    // Only faculty (and admins) may create, edit, or delete courses.
    // Returns false after sending 401/403, so handlers can just `return`.
    const requireFaculty = (req: Request<any>, res: Response) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return false;
        }
        if (currentUser.role !== "FACULTY" && currentUser.role !== "ADMIN") {
            res.status(403).json({ message: "Only faculty can manage courses" });
            return false;
        }
        return true;
    };

    const findAllCourses = async (req: Request, res: Response) => {
        res.json(await dao.findAllCourses());
    };
    const findCoursesForEnrolledUser = async (req: Request<{ userId: string }>, res: Response) => {
        let { userId } = req.params;
        if (userId === "current") {
            const currentUser = req.session["currentUser"];
            if (!currentUser) {
                res.sendStatus(401);
                return;
            }
            userId = currentUser._id;
        }
        res.json(await dao.findCoursesForEnrolledUser(userId));
    };
    const createCourse = async (req: Request<{}, any, Partial<Course>>, res: Response) => {
        if (!requireFaculty(req, res)) return;
        const currentUser = req.session["currentUser"]!;
        const newCourse = await dao.createCourse(req.body);
        await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
        res.json(newCourse);
    };
    const deleteCourse = async (req: Request<{ courseId: string }>, res: Response) => {
        if (!requireFaculty(req, res)) return;
        const { courseId } = req.params;
        await dao.deleteCourse(courseId);
        res.sendStatus(200);
    };
    const updateCourse = async (
        req: Request<{ courseId: string }, any, Partial<Course>>,
        res: Response
    ) => {
        if (!requireFaculty(req, res)) return;
        const { courseId } = req.params;
        const status = await dao.updateCourse(courseId, req.body);
        if (!status) {
            res.status(404).json({ message: `Course ${courseId} not found` });
            return;
        }
        res.json(status);
    };

    app.get("/api/courses", findAllCourses);
    app.put("/api/courses/:courseId", updateCourse);
    app.delete("/api/courses/:courseId", deleteCourse);
    app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
    app.post("/api/users/current/courses", createCourse);
}
