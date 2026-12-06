import type { Express, Request, Response } from "express";
import mongoose from "mongoose";
import UsersDao, { type User } from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import AttemptsDao from "../Attempts/dao";
import { isAdmin } from "../requireRole";

// Tell TypeScript what this app stores in req.session.
declare module "express-session" {
    interface SessionData {
        currentUser: User;
    }
}

// The DAO now talks to MongoDB, so every call returns a promise: each handler is async and awaits it.
export default function UserRoutes(app: Express) {
    const dao = UsersDao();
    // Only used to remove a deleted user's enrollments.
    const enrollmentsDao = EnrollmentsDao();
    // Used to delete a deleted user's quiz attempts.
    const attemptsDao = AttemptsDao();

    // Store a plain object (not a Mongoose document) in the session. The schema's
    // select: false already leaves the password out of every query result.
    const plain = (doc: any): User | null => (doc ? (doc.toObject() as User) : null);

    const signup = async (req: Request<{}, any, Partial<User>>, res: Response) => {
        const existing = await dao.findUserByUsername(req.body.username ?? "");
        if (existing) {
            res.status(400).json({ message: "Username already taken" });
            return;
        }
        // People may only sign themselves up as a student or as faculty. Anything else
        // (ADMIN, TA, a missing role) becomes STUDENT, so nobody can make themself an admin.
        const role = req.body.role === "FACULTY" ? "FACULTY" : "STUDENT";
        const currentUser = plain(await dao.createUser({ ...req.body, role }));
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
        // Like the book, anyone may update a user (Profile and the admin Users screen gate this in the UI).
        const userUpdates = { ...req.body };
        delete userUpdates._id; // the id in the path decides which user changes
        // Only admins may change roles; otherwise a student or faculty member could
        // promote themself (or anyone else) to ADMIN from Profile or People.
        if (!isAdmin(sessionUser)) delete userUpdates.role;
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
        if (sessionUser?._id === userId) {
            req.session["currentUser"] = updated;
        }
        res.json(updated);
    };
    const createUser = async (req: Request<{}, any, Partial<User>>, res: Response) => {
        // Like the book, anyone may create a user, but only an admin picks the role;
        // otherwise anyone could create an ADMIN account. Everyone else creates students.
        const newUser = { ...req.body };
        if (!isAdmin(req.session["currentUser"])) newUser.role = "STUDENT";
        if (newUser.username && (await dao.findUserByUsername(newUser.username))) {
            res.status(400).json({ message: "Username already taken" });
            return;
        }
        const created = plain(await dao.createUser(newUser));
        delete (created as Partial<User>).password;
        res.json(created);
    };
    const deleteUser = async (req: Request<{ userId: string }>, res: Response) => {
        // Like the book, no role check here; the admin Users screen and People Delete are faculty-only in the UI.
        const sessionUser = req.session["currentUser"];
        const deleted = await dao.deleteUser(req.params.userId);
        if (!deleted) {
            res.status(404).json({ message: `User ${req.params.userId} not found` });
            return;
        }
        // "This removes them from every course": drop their enrollment documents too.
        await enrollmentsDao.unenrollUserFromAllCourses(req.params.userId);
        // ...and their quiz attempts.
        await attemptsDao.deleteAttemptsForUser(req.params.userId);
        // If someone deleted their own account, don't leave them signed in as a user that no longer exists.
        if (sessionUser?._id === req.params.userId) {
            delete req.session["currentUser"];
        }
        res.json(deleted);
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
    // GET /api/courses/:cid/users moved to Courses routes (§6.4.3.5).
}
