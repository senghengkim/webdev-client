import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database";
import model from "./model";

export type Assignment = Database["assignments"][number] & { availableUntil?: string };

// Mirrors the Modules DAO: assignments come from MongoDB, so no in-memory db argument.
export default function AssignmentsDao() {
    // Every assignment whose `course` field matches.
    function findAssignmentsForCourse(courseId: string) {
        return model.find({ course: courseId });
    }
    // String ids like the rest of the app, instead of MongoDB's ObjectId.
    function createAssignment(assignment: Partial<Assignment>) {
        const newAssignment = { ...assignment, _id: uuidv4() };
        return model.create(newAssignment);
    }
    // $set changes only the fields sent; resolves to { matchedCount, modifiedCount }.
    function updateAssignment(assignmentId: string, assignmentUpdates: Partial<Assignment>) {
        return model.updateOne({ _id: assignmentId }, { $set: assignmentUpdates });
    }
    // Resolves to { deletedCount }.
    function deleteAssignment(assignmentId: string) {
        return model.deleteOne({ _id: assignmentId });
    }
    function findAssignmentById(assignmentId: string) {
        return model.findById(assignmentId);
    }
    return {
        findAssignmentsForCourse,
        createAssignment,
        updateAssignment,
        deleteAssignment,
        findAssignmentById,
    };
}
