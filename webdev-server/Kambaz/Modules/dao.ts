import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database";
import model from "./model";

export type Module = Database["modules"][number];

// Modules now come from MongoDB, so the DAO no longer needs the in-memory db.
export default function ModulesDao() {
    // Every module whose `course` field matches, like WHERE course = ? in SQL.
    function findModulesForCourse(courseId: string) {
        return model.find({ course: courseId });
    }
    // MongoDB would make an ObjectId; this app uses string ids, so make one here.
    function createModule(module: Partial<Module>) {
        const newModule = { ...module, _id: uuidv4() };
        return model.create(newModule);
    }
    // Resolves to { deletedCount }, so the route can tell whether anything was removed.
    function deleteModule(moduleId: string) {
        return model.deleteOne({ _id: moduleId });
    }
    // $set changes only the fields sent; resolves to { matchedCount, modifiedCount }.
    function updateModule(moduleId: string, moduleUpdates: Partial<Module>) {
        return model.updateOne({ _id: moduleId }, { $set: moduleUpdates });
    }
    function findModuleById(moduleId: string) {
        return model.findById(moduleId);
    }
    return {
        findModulesForCourse,
        createModule,
        deleteModule,
        updateModule,
        findModuleById,
    };
}
