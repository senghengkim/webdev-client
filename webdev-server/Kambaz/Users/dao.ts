import model from "./model";
import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database";

// Still exported so routes.ts and the session type keep compiling while the routes move to MongoDB.
export type { Database };
// Same fields as users.json, with role limited to the values the schema's enum allows.
export type User = Omit<Database["users"][number], "role"> & {
    role: "STUDENT" | "FACULTY" | "ADMIN" | "USER" | "TA";
};

// Kambaz-named functions over the generic model calls. Each one returns a promise: routes must await it.
export default function UsersDao() {
    const findAllUsers = () => model.find();
    const findUserById = (userId: string) => model.findById(userId);
    const findUserByUsername = (username: string) => model.findOne({ username: username });
    const findUserByCredentials = (username: string, password: string) =>
        model.findOne({ username, password });
    // $set changes only the fields sent; the rest of the document stays as it was.
    // runValidators makes Mongoose check the schema here too (e.g. role must be in its enum);
    // by default it only checks on create.
    const updateUser = (userId: string, user: Partial<User>) =>
        model.updateOne({ _id: userId }, { $set: user }, { runValidators: true });
    // findByIdAndDelete finds the user by _id and removes it (null if there was none).
    const deleteUser = (userId: string) => model.findByIdAndDelete(userId);
    const createUser = (user: Partial<User>) => {
        const newUser = { ...user, _id: uuidv4() }; // string id, like the ones in the JSON files
        return model.create(newUser);
    };
    // A predicate: only users whose role matches, e.g. { role: "FACULTY" }.
    const findUsersByRole = (role: User["role"]) => model.find({ role });
    // Case-insensitive match on first OR last name, so "thor" finds Thor.
    const findUsersByPartialName = (partialName: string) => {
        // Escape characters like ( or * so typing them searches for them instead of breaking the regex.
        const escaped = partialName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(escaped, "i");
        return model.find({
            $or: [{ firstName: { $regex: regex } }, { lastName: { $regex: regex } }],
        });
    };
    // Course People still reads enrollments from memory until §6.4, so it looks users up by a list of ids.
    const findUsersByIds = (userIds: string[]) => model.find({ _id: { $in: userIds } });
    return {
        createUser,
        findAllUsers,
        findUserById,
        findUserByUsername,
        findUserByCredentials,
        updateUser,
        deleteUser,
        findUsersByRole,
        findUsersByPartialName,
        findUsersByIds,
    };
}
