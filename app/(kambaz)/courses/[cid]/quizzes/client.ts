import axios from "axios";
import type { Attempt, AttemptResult, Quiz, SubmittedAnswers } from "../../../store/quizzesStore";

// Every quiz route needs to know who is signed in, so every call sends the session cookie
// (withCredentials). Without it the browser leaves the cookie off and the server answers 401.
const axiosWithCredentials = axios.create({ withCredentials: true });
// Kambaz calls its own site ("/api/..."), and next.config.ts forwards those requests to the Express
// server. To the browser the session cookie is then first-party, so Safari and Chrome keep it.
const HTTP_SERVER = "";
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

// ---- Quizzes ----

// GET /api/courses/:cid/quizzes -> the Quiz List (faculty: all; students: published only).
export const findQuizzesForCourse = async (courseId: string): Promise<Quiz[]> => {
    const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/quizzes`);
    return data;
};

// POST /api/courses/:cid/quizzes -> "+ Quiz". The server fills in every default
// ("Unnamed Quiz", 20 minutes, unpublished, ...); pass fields only to override some.
export const createQuiz = async (courseId: string, quiz: Partial<Quiz> = {}): Promise<Quiz> => {
    const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/quizzes`, quiz);
    return data;
};

// GET /api/quizzes/:qid -> one quiz. Faculty get everything; students get it without the answers.
export const findQuizById = async (quizId: string): Promise<Quiz> => {
    const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}`);
    return data;
};

// PUT /api/quizzes/:qid -> Save in the editors. Returns the saved quiz, with points recomputed.
export const updateQuiz = async (quiz: Quiz): Promise<Quiz> => {
    // These two only exist in what the server sends to lists/students; they aren't stored fields.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { hasAccessCode, questionCount, ...fields } = quiz;
    const { data } = await axiosWithCredentials.put(`${QUIZZES_API}/${quiz._id}`, fields);
    return data;
};

// PUT /api/quizzes/:qid/publish -> the 🚫 / ✅ toggle. Returns the saved quiz.
export const setQuizPublished = async (quizId: string, published: boolean): Promise<Quiz> => {
    const { data } = await axiosWithCredentials.put(`${QUIZZES_API}/${quizId}/publish`, { published });
    return data;
};

// POST /api/quizzes/:qid/copy -> a copy of the quiz in courseId (the same course or another).
// Returns the copy: new id, same settings and questions, unpublished.
export const copyQuiz = async (quizId: string, courseId: string): Promise<Quiz> => {
    const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/copy`, { courseId });
    return data;
};

// DELETE /api/quizzes/:qid -> removes the quiz and every attempt at it.
export const deleteQuiz = async (quizId: string) => {
    const { data } = await axiosWithCredentials.delete(`${QUIZZES_API}/${quizId}`);
    return data;
};

// ---- Attempts (students) ----

// POST /api/quizzes/:qid/attempts -> submit answers. The server checks the dates, access code and
// attempts left, grades it, saves it, and returns the graded attempt.
export const submitAttempt = async (
    quizId: string,
    answers: SubmittedAnswers,
    accessCode?: string,
): Promise<AttemptResult> => {
    const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, {
        answers,
        accessCode,
    });
    return data;
};

// POST /api/quizzes/:qid/access-code -> resolves if the code is right, throws (403) if it's wrong.
// The Take Quiz page asks for the code before showing the questions.
export const checkAccessCode = async (quizId: string, accessCode: string) => {
    await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/access-code`, { accessCode });
};

// GET /api/quizzes/:qid/attempts/latest -> my last attempt (or null) and attempts used / allowed.
export const findLatestAttempt = async (quizId: string): Promise<AttemptResult> => {
    const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}/attempts/latest`);
    return data;
};

// GET /api/courses/:cid/attempts/latest -> my latest score on each quiz in the course (no answers).
export const findLatestAttemptsForCourse = async (courseId: string): Promise<Attempt[]> => {
    const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/attempts/latest`);
    return data;
};

// When the server refuses (403 "No attempts left for this quiz.", 400 bad value, ...), it sends
// { message }. Pages can show that text instead of axios's generic "Request failed with status 403".
export const errorMessage = (error: unknown): string =>
    (axios.isAxiosError(error) && error.response?.data?.message) ||
    (error instanceof Error ? error.message : "Something went wrong.");
