import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database";

export type Course = Database["courses"][number];

export default function CoursesDao(db: Database) {
    function findAllCourses() {
        return db.courses;
    }
    function findCoursesForEnrolledUser(userId: string) {
        const { courses, enrollments } = db;
        return courses.filter((course) =>
            enrollments.some(
                (enrollment) => enrollment.user === userId && enrollment.course === course._id
            )
        );
    }
    function createCourse(course: Partial<Course>) {
        const newCourse = { ...course, _id: uuidv4() } as Course;
        db.courses = [...db.courses, newCourse];
        return newCourse;
    }
    function deleteCourse(courseId: string) {
        const { courses, enrollments } = db;
        db.courses = courses.filter((course) => course._id !== courseId);
        db.enrollments = enrollments.filter((enrollment) => enrollment.course !== courseId);
    }
    function updateCourse(courseId: string, courseUpdates: Partial<Course>) {
        const { courses } = db;
        const course = courses.find((course) => course._id === courseId);
        if (!course) return undefined;
        Object.assign(course, courseUpdates, { _id: courseId });
        return course;
    }
    return { findAllCourses, findCoursesForEnrolledUser, createCourse, deleteCourse, updateCourse };
}
