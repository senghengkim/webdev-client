import "dotenv/config";
import express from "express";
import mongoose from "mongoose"; // load the mongoose library
import cors from "cors";
import session, { type SessionOptions } from "express-session";
import UserRoutes from "./Kambaz/Users/routes";
import CourseRoutes from "./Kambaz/Courses/routes";
import ModuleRoutes from "./Kambaz/Modules/routes";
import AssignmentRoutes from "./Kambaz/Assignments/routes";
import EnrollmentRoutes from "./Kambaz/Enrollments/routes";
import QuizRoutes from "./Kambaz/Quizzes/routes";
import AttemptRoutes from "./Kambaz/Attempts/routes";
import Hello from "./Hello";
import Lab5 from "./Lab5/index";
import Lab6 from "./Lab6/index";
// Read the database address from .env (Render will hold the Atlas one); fall back to the local database.
const CONNECTION_STRING =
    process.env.DATABASE_CONNECTION_STRING ||
    "mongodb://127.0.0.1:27017/kambaz";
await mongoose.connect(CONNECTION_STRING); // connect to the kambaz database
const app = express();
// CLIENT_URL may list several client sites, separated by commas (for example the a5 and ch6 Vercel links).
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
app.use(
    cors({
        credentials: true,
        origin: allowedOrigins,
    })
);
const sessionOptions: SessionOptions = {
    secret: process.env.SESSION_SECRET || "kambaz",
    resave: false,
    saveUninitialized: false,
};
if (process.env.SERVER_ENV !== "development") {
    sessionOptions.proxy = true;
    sessionOptions.cookie = {
        sameSite: "none",
        secure: true,
    };
}
app.use(session(sessionOptions));
app.use(express.json());
UserRoutes(app);
CourseRoutes(app); // courses come from MongoDB now, so no db argument
ModuleRoutes(app); // modules come from MongoDB now too
AssignmentRoutes(app); // assignments come from MongoDB now too
EnrollmentRoutes(app); // enrollments come from MongoDB now too
QuizRoutes(app); // final project: quizzes (questions inside each quiz)
AttemptRoutes(app); // final project: students' graded quiz submissions
Lab5(app);
Lab6(app);
Hello(app);
app.listen(process.env.PORT || 4000);
