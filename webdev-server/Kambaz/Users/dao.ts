import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database";

export type { Database };
export type User = Database["users"][number];

// Reads and writes db.users directly so every DAO sees the same users.
export default function UsersDao(db: Database) {
    const createUser = (user: Partial<User>) => {
        const newUser = { ...user, _id: uuidv4() } as User;
        db.users = [...db.users, newUser];
        return newUser;
    };
    const findAllUsers = () => db.users;
    const findUserById = (userId: string) => db.users.find((user) => user._id === userId);
    const findUserByUsername = (username: string) =>
        db.users.find((user) => user.username === username);
    const findUserByCredentials = (username: string, password: string) =>
        db.users.find((user) => user.username === username && user.password === password);
    const findUsersForCourse = (courseId: string) =>
        db.users.filter((user) =>
            db.enrollments.some(
                (enrollment) => enrollment.course === courseId && enrollment.user === user._id
            )
        );
    // Merge the updates over the stored user and keep its _id, so a partial body cannot drop fields.
    const updateUser = (userId: string, updates: Partial<User>) =>
        (db.users = db.users.map((u) => (u._id === userId ? { ...u, ...updates, _id: userId } : u)));
    const deleteUser = (userId: string) => {
        db.users = db.users.filter((user) => user._id !== userId);
        db.enrollments = db.enrollments.filter((enrollment) => enrollment.user !== userId);
    };
    return {
        createUser,
        findAllUsers,
        findUserById,
        findUserByUsername,
        findUserByCredentials,
        findUsersForCourse,
        updateUser,
        deleteUser,
    };
}
