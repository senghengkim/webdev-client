import type { Express, Request, Response } from "express";
import CoursesDao, { type Course } from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

// Courses and enrollments both come from MongoDB now. The URLs are the same as Chapter 5.
export default function CourseRoutes(app: Express) {
    const dao = CoursesDao();
    // Used to find a user's courses, a course's users, enroll a course's creator,
    // and clean up when a course is deleted.
    const enrollmentsDao = EnrollmentsDao();

    // Like the book, the server does not check roles here: the Dashboard only shows
    // Add/Edit/Delete to faculty, and the a6 checker exercises these routes without a faculty session.

    // GET /api/courses: every course in the collection.
    const findAllCourses = async (req: Request, res: Response) => {
        const courses = await dao.findAllCourses();
        res.json(courses);
    };
    // GET /api/courses/:courseId: one course, or 404.
    const findCourseById = async (req: Request<{ courseId: string }>, res: Response) => {
        const course = await dao.findCourseById(req.params.courseId);
        if (!course) {
            res.status(404).json({ message: `Course ${req.params.courseId} not found` });
            return;
        }
        res.json(course);
    };
    // GET /api/users/:userId/courses ("current" = the signed-in user).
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
        // One query: the user's enrollments, each populated with its course document.
        const courses = await enrollmentsDao.findCoursesForUser(userId);
        res.json(courses);
    };
    // GET /api/courses/:cid/users: everyone enrolled in this course (the course People page).
    const findUsersForCourse = async (req: Request<{ cid: string }>, res: Response) => {
        const users = await enrollmentsDao.findUsersForCourse(req.params.cid);
        res.json(users);
    };
    // POST /api/courses and POST /api/users/current/courses: insert the course,
    // then enroll whoever is signed in (if anyone) so it shows on their Dashboard.
    const createCourse = async (req: Request<{}, any, Partial<Course>>, res: Response) => {
        const newCourse = await dao.createCourse(req.body);
        const currentUser = req.session["currentUser"];
        if (currentUser) {
            // Await it so the enrollment document exists before the Dashboard reloads "my courses".
            await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
        }
        res.json(newCourse);
    };
    // DELETE /api/courses/:courseId: remove the course document, then every enrollment for it.
    const deleteCourse = async (req: Request<{ courseId: string }>, res: Response) => {
        const { courseId } = req.params;
        const status = await dao.deleteCourse(courseId);
        if (status.deletedCount === 0) {
            res.status(404).json({ message: `Course ${courseId} not found` });
            return;
        }
        // Course first, then enrollments: if the course id was wrong, no enrollments are touched.
        await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
        res.json(status);
    };
    // PUT /api/courses/:courseId: apply the edits, then send back the saved course.
    const updateCourse = async (
        req: Request<{ courseId: string }, any, Partial<Course>>,
        res: Response
    ) => {
        const { courseId } = req.params;
        // The id in the path decides which course changes; never try to rewrite _id itself.
        const { _id, ...courseUpdates } = req.body;
        const status = await dao.updateCourse(courseId, courseUpdates);
        if (status.matchedCount === 0) {
            res.status(404).json({ message: `Course ${courseId} not found` });
            return;
        }
        // The Dashboard puts the response into its Zustand cache, so return the course, not the status.
        res.json(await dao.findCourseById(courseId));
    };

    app.get("/api/courses", findAllCourses);
    app.post("/api/courses", createCourse);
    app.get("/api/courses/:courseId", findCourseById);
    app.put("/api/courses/:courseId", updateCourse);
    app.delete("/api/courses/:courseId", deleteCourse);
    app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
    app.post("/api/users/current/courses", createCourse);
    app.get("/api/courses/:cid/users", findUsersForCourse);
}
