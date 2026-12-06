import model from "./model";
import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database";

// Same fields as courses.json; routes use it to type request bodies.
export type Course = Database["courses"][number] & { author?: string };

// No more `db` argument: every function talks to the "courses" collection through the model.
// Each one returns a promise, so routes must await it.
export default function CoursesDao() {
    // Every course document.
    function findAllCourses() {
        return model.find();
    }
    // One course by primary key (null if there is none).
    function findCourseById(courseId: string) {
        return model.findById(courseId);
    }
    // The courses a faculty member created (their Dashboard).
    function findCoursesByAuthor(userId: string) {
        return model.find({ author: userId });
    }
    // Insert a copy of the course with a fresh string id; resolves to the saved document.
    function createCourse(course: Partial<Course>) {
        const newCourse = { ...course, _id: uuidv4() };
        return model.create(newCourse);
    }
    // Remove the course document; the status says how many were deleted.
    function deleteCourse(courseId: string) {
        return model.deleteOne({ _id: courseId });
    }
    // $set changes only the fields sent (e.g. name, description); MongoDB does the merge.
    function updateCourse(courseId: string, courseUpdates: Partial<Course>) {
        return model.updateOne({ _id: courseId }, { $set: courseUpdates });
    }
    return {
        findAllCourses,
        findCourseById,
        findCoursesByAuthor,
        createCourse,
        deleteCourse,
        updateCourse,
    };
}
