import type { Express, Request, Response } from "express";
import type { Database } from "../Database";
import CoursesDao, { type Course } from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function CourseRoutes(app: Express, db: Database) {
    const dao = CoursesDao(db);
    const enrollmentsDao = EnrollmentsDao(db);

    const findAllCourses = (req: Request, res: Response) => {
        res.json(dao.findAllCourses());
    };
    const findCoursesForEnrolledUser = (req: Request<{ userId: string }>, res: Response) => {
        let { userId } = req.params;
        if (userId === "current") {
            const currentUser = req.session["currentUser"];
            if (!currentUser) {
                res.sendStatus(401);
                return;
            }
            userId = currentUser._id;
        }
        res.json(dao.findCoursesForEnrolledUser(userId));
    };
    const createCourse = (req: Request<{}, any, Partial<Course>>, res: Response) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        const newCourse = dao.createCourse(req.body);
        enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
        res.json(newCourse);
    };
    const deleteCourse = (req: Request<{ courseId: string }>, res: Response) => {
        const { courseId } = req.params;
        dao.deleteCourse(courseId);
        res.sendStatus(200);
    };
    const updateCourse = (
        req: Request<{ courseId: string }, any, Partial<Course>>,
        res: Response
    ) => {
        const { courseId } = req.params;
        const status = dao.updateCourse(courseId, req.body);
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
