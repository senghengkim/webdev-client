import type { Request, Response } from "express";
import QuizzesDao, { type Quiz } from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import { isFaculty } from "../requireRole";

const quizzesDao = QuizzesDao();
const enrollmentsDao = EnrollmentsDao();

// Who may see a course's quizzes: faculty/admins always; anyone else only if enrolled in the course.
export async function canSeeCourseQuizzes(req: Request, courseId: string) {
    const user = req.session["currentUser"];
    if (!user) return false;
    if (isFaculty(user)) return true;
    return enrollmentsDao.isUserEnrolled(user._id, courseId);
}

// Load one quiz for the signed-in user, or send the right error and return null:
//   404 if it doesn't exist, or if a student asks for an unpublished quiz (to them it doesn't exist yet)
//   403 if a student isn't enrolled in the quiz's course
// Callers must already have checked that someone is signed in (requireRole()).
export async function loadQuizForUser(req: Request, res: Response, quizId: string): Promise<Quiz | null> {
    const user = req.session["currentUser"];
    const quiz = await quizzesDao.findQuizById(quizId);
    if (!quiz || (!isFaculty(user) && !quiz.published)) {
        res.status(404).json({ message: `Quiz ${quizId} not found` });
        return null;
    }
    if (!(await canSeeCourseQuizzes(req, quiz.course))) {
        res.status(403).json({ message: "You are not enrolled in this course." });
        return null;
    }
    return quiz;
}

// What a student may see of a quiz: everything except the answer key and the access code.
// The browser can't leak what it never receives, so the answers stay on the server.
export function toStudentQuiz(quiz: Quiz) {
    const { accessCode, questions, ...rest } = quiz;
    return {
        ...rest,
        hasAccessCode: !!accessCode, // so the page knows to ask for a code, without revealing it
        questions: questions.map(({ choices, correctAnswer, possibleAnswers, caseInsensitive, ...q }) => ({
            ...q,
            // Keep each choice's id and text so it can be shown and picked; drop which one is correct.
            choices: q.type === "MULTIPLE_CHOICE" ? choices.map(({ _id, text }) => ({ _id, text })) : [],
        })),
    };
}

// A quiz as it appears in the Quiz List: no questions (they can be big) and no access code,
// just how many questions there are.
export function toListItem(quiz: Quiz) {
    const { accessCode, questions, ...rest } = quiz;
    return { ...rest, hasAccessCode: !!accessCode, questionCount: questions?.length ?? 0 };
}
