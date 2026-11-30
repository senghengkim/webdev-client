import type { Express, Request, Response } from "express";
import UsersDao, { type Database, type User } from "./dao";

// Tell TypeScript what this app stores in req.session.
declare module "express-session" {
    interface SessionData {
        currentUser: User;
    }
}

export default function UserRoutes(app: Express, db: Database) {
    const dao = UsersDao(db);

    // Faculty (and admins) manage people; other users only read.
    const isFaculty = (user?: User) => user?.role === "FACULTY" || user?.role === "ADMIN";
    // Never send passwords to the People screen.
    const withoutPassword = (user: User) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...rest } = user;
        return rest;
    };

    const signup = (req: Request<{}, any, Partial<User>>, res: Response) => {
        const user = dao.findUserByUsername(req.body.username ?? "");
        if (user) {
            res.status(400).json({ message: "Username already in use" });
            return;
        }
        const currentUser = dao.createUser(req.body);
        req.session["currentUser"] = currentUser;
        res.json(currentUser);
    };
    const signin = (
        req: Request<{}, any, { username: string; password: string }>,
        res: Response
    ) => {
        const { username, password } = req.body;
        const currentUser = dao.findUserByCredentials(username, password);
        if (currentUser) {
            req.session["currentUser"] = currentUser;
            res.json(currentUser);
        } else {
            res.status(401).json({ message: "Unable to login. Try again later." });
        }
    };
    const signout = (req: Request, res: Response) => {
        req.session.destroy(() => {
            res.sendStatus(200);
        });
    };
    const profile = (req: Request, res: Response) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        res.json(currentUser);
    };
    const updateUser = (
        req: Request<{ userId: string }, any, Partial<User>>,
        res: Response
    ) => {
        const userId = req.params.userId;
        const sessionUser = req.session["currentUser"];
        if (!sessionUser || (sessionUser._id !== userId && !isFaculty(sessionUser))) {
            res.status(403).json({ message: "Only faculty can edit other users" });
            return;
        }
        if (!dao.findUserById(userId)) {
            res.status(404).json({ message: `User ${userId} not found` });
            return;
        }
        const userUpdates = { ...req.body };
        // Only faculty may change roles; otherwise a student could promote themself on Profile.
        if (!isFaculty(sessionUser)) delete userUpdates.role;
        dao.updateUser(userId, userUpdates);
        const currentUser = dao.findUserById(userId);
        // Keep the session in sync when the signed-in user edits their own profile.
        if (currentUser && req.session["currentUser"]?._id === userId) {
            req.session["currentUser"] = currentUser;
        }
        if (!currentUser) {
            res.json(null);
            return;
        }
        // Profile (self) needs its own record back; faculty editing someone else never sees a password.
        res.json(sessionUser._id === userId ? currentUser : withoutPassword(currentUser));
    };

    const findUsersForCourse = (req: Request<{ cid: string }>, res: Response) => {
        res.json(dao.findUsersForCourse(req.params.cid).map(withoutPassword));
    };
    const createUser = (req: Request<{}, any, Partial<User>>, res: Response) => {
        if (!isFaculty(req.session["currentUser"])) {
            res.status(403).json({ message: "Only faculty can create users" });
            return;
        }
        if (req.body.username && dao.findUserByUsername(req.body.username)) {
            res.status(400).json({ message: "Username already in use" });
            return;
        }
        res.json(withoutPassword(dao.createUser(req.body)));
    };
    const deleteUser = (req: Request<{ userId: string }>, res: Response) => {
        const sessionUser = req.session["currentUser"];
        if (!isFaculty(sessionUser)) {
            res.status(403).json({ message: "Only faculty can delete users" });
            return;
        }
        if (sessionUser?._id === req.params.userId) {
            res.status(400).json({ message: "You cannot delete yourself" });
            return;
        }
        dao.deleteUser(req.params.userId);
        res.sendStatus(200);
    };

    app.post("/api/users/signup", signup);
    app.post("/api/users/signin", signin);
    app.post("/api/users/signout", signout);
    app.get("/api/users/profile", profile);
    app.put("/api/users/:userId", updateUser);
    app.get("/api/courses/:cid/users", findUsersForCourse);
    app.post("/api/users", createUser);
    app.delete("/api/users/:userId", deleteUser);
}
