import type { Express, Request, Response } from "express";
import mongoose from "mongoose";
import UsersDao, { type User } from "./dao";
import db from "../Database";
import EnrollmentsDao from "../Enrollments/dao";

// Tell TypeScript what this app stores in req.session.
declare module "express-session" {
    interface SessionData {
        currentUser: User;
    }
}

// The DAO now talks to MongoDB, so every call returns a promise: each handler is async and awaits it.
export default function UserRoutes(app: Express) {
    const dao = UsersDao();
    // Enrollments are still in memory until §6.4; only Course People needs them here.
    const enrollmentsDao = EnrollmentsDao(db);

    // Faculty (and admins) manage people; other users only read.
    const isFaculty = (user?: User) => user?.role === "FACULTY" || user?.role === "ADMIN";
    // Store a plain object (not a Mongoose document) in the session. The schema's
    // select: false already leaves the password out of every query result.
    const plain = (doc: any): User | null => (doc ? (doc.toObject() as User) : null);

    const signup = async (req: Request<{}, any, Partial<User>>, res: Response) => {
        const existing = await dao.findUserByUsername(req.body.username ?? "");
        if (existing) {
            res.status(400).json({ message: "Username already taken" });
            return;
        }
        const currentUser = plain(await dao.createUser(req.body));
        delete (currentUser as Partial<User>).password; // create returns the full document
        req.session["currentUser"] = currentUser;
        res.json(currentUser);
    };
    const signin = async (
        req: Request<{}, any, { username: string; password: string }>,
        res: Response
    ) => {
        const { username, password } = req.body;
        const currentUser = plain(await dao.findUserByCredentials(username, password));
        if (!currentUser) {
            res.status(401).json({ message: "Unable to login. Try again later." });
            return;
        }
        req.session["currentUser"] = currentUser;
        res.json(currentUser);
    };
    const signout = async (req: Request, res: Response) => {
        req.session.destroy(() => {
            res.sendStatus(200);
        });
    };
    const profile = async (req: Request, res: Response) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        res.json(currentUser);
    };

    // GET /api/users, optionally filtered: ?role=FACULTY or ?name=thor.
    const findAllUsers = async (req: Request, res: Response) => {
        const { role, name } = req.query;
        if (typeof role === "string" && role) {
            res.json(await dao.findUsersByRole(role as User["role"]));
            return;
        }
        if (typeof name === "string" && name) {
            res.json(await dao.findUsersByPartialName(name));
            return;
        }
        res.json(await dao.findAllUsers());
    };
    const findUserById = async (req: Request<{ userId: string }>, res: Response) => {
        const user = await dao.findUserById(req.params.userId);
        if (!user) {
            res.status(404).json({ message: `User ${req.params.userId} not found` });
            return;
        }
        res.json(user);
    };
    const updateUser = async (
        req: Request<{ userId: string }, any, Partial<User>>,
        res: Response
    ) => {
        const { userId } = req.params;
        const sessionUser = req.session["currentUser"];
        if (!sessionUser || (sessionUser._id !== userId && !isFaculty(sessionUser))) {
            res.status(403).json({ message: "Only faculty can edit other users" });
            return;
        }
        const userUpdates = { ...req.body };
        delete userUpdates._id; // the id in the path decides which user changes
        // Only faculty may change roles; otherwise a student could promote themself on Profile.
        if (!isFaculty(sessionUser)) delete userUpdates.role;
        // A blank password box on Profile means "keep my password", not "set it to empty".
        if (!userUpdates.password) delete userUpdates.password;
        let status;
        try {
            status = await dao.updateUser(userId, userUpdates);
        } catch (e) {
            // The schema rejected a value (e.g. a role not in its enum): tell the client why.
            if (e instanceof mongoose.Error.ValidationError) {
                res.status(400).json({ message: e.message });
                return;
            }
            throw e;
        }
        if (status.matchedCount === 0) {
            res.status(404).json({ message: `User ${userId} not found` });
            return;
        }
        const updated = plain(await dao.findUserById(userId));
        // The session holds a copy of the signed-in user; refresh it when they edit themself.
        if (sessionUser._id === userId) {
            req.session["currentUser"] = updated;
        }
        res.json(updated);
    };
    const createUser = async (req: Request<{}, any, Partial<User>>, res: Response) => {
        if (!isFaculty(req.session["currentUser"])) {
            res.status(403).json({ message: "Only faculty can create users" });
            return;
        }
        if (req.body.username && (await dao.findUserByUsername(req.body.username))) {
            res.status(400).json({ message: "Username already taken" });
            return;
        }
        const created = plain(await dao.createUser(req.body));
        delete (created as Partial<User>).password;
        res.json(created);
    };
    const deleteUser = async (req: Request<{ userId: string }>, res: Response) => {
        const sessionUser = req.session["currentUser"];
        if (!isFaculty(sessionUser)) {
            res.status(403).json({ message: "Only faculty can delete users" });
            return;
        }
        if (sessionUser?._id === req.params.userId) {
            res.status(400).json({ message: "You cannot delete yourself" });
            return;
        }
        const deleted = await dao.deleteUser(req.params.userId);
        if (!deleted) {
            res.status(404).json({ message: `User ${req.params.userId} not found` });
            return;
        }
        res.json(deleted);
    };
    // Course People: ids come from the in-memory enrollments, user details from MongoDB.
    const findUsersForCourse = async (req: Request<{ cid: string }>, res: Response) => {
        const userIds = enrollmentsDao
            .findAllEnrollments()
            .filter((enrollment) => enrollment.course === req.params.cid)
            .map((enrollment) => enrollment.user);
        res.json(await dao.findUsersByIds(userIds));
    };

    app.post("/api/users/signup", signup);
    app.post("/api/users/signin", signin);
    app.post("/api/users/signout", signout);
    app.get("/api/users/profile", profile);
    app.get("/api/users", findAllUsers);
    app.get("/api/users/:userId", findUserById);
    app.put("/api/users/:userId", updateUser);
    app.post("/api/users", createUser);
    app.delete("/api/users/:userId", deleteUser);
    app.get("/api/courses/:cid/users", findUsersForCourse);
}
