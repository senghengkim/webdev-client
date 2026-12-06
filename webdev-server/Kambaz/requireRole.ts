import type { NextFunction, Request, Response } from "express";
import type { User } from "./Users/dao";

export type Role = User["role"];

// Roles that author and grade quizzes. Use with requireRole(...FACULTY_ROLES).
export const FACULTY_ROLES: Role[] = ["FACULTY", "ADMIN"];

export const isFaculty = (user?: Pick<User, "role"> | null) =>
    !!user && FACULTY_ROLES.includes(user.role);

// Only admins may give anyone a role (or change one), so nobody can promote themself.
export const isAdmin = (user?: Pick<User, "role"> | null) => user?.role === "ADMIN";

// Express middleware that only lets signed-in users with one of the given roles through:
//   401 when nobody is signed in, 403 when the signed-in user has another role.
// With no roles it just requires a signed-in user.
//   app.post("/api/courses/:cid/quizzes", requireRole(...FACULTY_ROLES), createQuiz);
//   app.post("/api/quizzes/:qid/attempts", requireRole("STUDENT"), submitAttempt);
export default function requireRole(...roles: Role[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        const currentUser = req.session.currentUser;
        if (!currentUser) {
            res.status(401).json({ message: "Sign in first." });
            return;
        }
        if (roles.length > 0 && !roles.includes(currentUser.role)) {
            res.status(403).json({ message: `Only ${roles.join(" or ")} can do this.` });
            return;
        }
        next();
    };
}
