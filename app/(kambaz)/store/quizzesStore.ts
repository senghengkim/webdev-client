"use client";

import { create } from "zustand";

// The server (Express + MongoDB) owns quiz data. These types describe what it sends back, and the
// store below is only a client-side cache of the current course's quiz list, like assignmentsStore.

export type QuizType = "GRADED_QUIZ" | "PRACTICE_QUIZ" | "GRADED_SURVEY" | "UNGRADED_SURVEY";
export type AssignmentGroup = "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";
export type ShowCorrectAnswers = "IMMEDIATELY" | "AFTER_LAST_ATTEMPT" | "AFTER_DUE_DATE" | "NEVER";
export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";

// One option of a multiple-choice question. `correct` is only sent to faculty.
export type Choice = {
    _id: string;
    text: string;
    correct?: boolean;
};

// The answer fields (`correct` on choices, `correctAnswer`, `possibleAnswers`, `caseInsensitive`) are
// only sent to faculty; a student's copy of the quiz doesn't have them.
export type Question = {
    _id: string;
    type: QuestionType;
    title: string;
    points: number;
    question: string; // HTML from the rich text editor
    choices: Choice[]; // MULTIPLE_CHOICE
    correctAnswer?: boolean; // TRUE_FALSE
    possibleAnswers?: string[]; // FILL_IN_BLANK
    caseInsensitive?: boolean; // FILL_IN_BLANK
};

// Dates arrive from the server as ISO strings (e.g. "2026-12-20T23:59:00.000Z") or are missing/null.
export type Quiz = {
    _id: string;
    course: string;
    title: string;
    description: string;
    quizType: QuizType;
    points: number; // always the sum of the questions' points (the server computes it)
    assignmentGroup: AssignmentGroup;
    shuffleAnswers: boolean;
    timeLimit: number; // minutes
    multipleAttempts: boolean;
    howManyAttempts: number;
    showCorrectAnswers: ShowCorrectAnswers;
    oneQuestionAtATime: boolean;
    webcamRequired: boolean;
    lockQuestionsAfterAnswering: boolean;
    // null = cleared in the editor (sent as null so the server removes the date; a missing field
    // would leave the old date in place).
    dueDate?: string | null;
    availableDate?: string | null;
    untilDate?: string | null;
    published: boolean;
    accessCode?: string; // faculty only
    hasAccessCode?: boolean; // students and lists: "does this quiz ask for a code?"
    questions?: Question[]; // missing in the Quiz List (it only needs the count)
    questionCount?: number; // only in the Quiz List
};

// What a student sends when submitting: question id -> chosen choice id / true or false / typed text.
export type SubmittedAnswers = Record<string, string | boolean>;

// One graded answer inside a saved attempt.
export type GradedAnswer = {
    question: string;
    choice?: string;
    value?: boolean;
    text?: string;
    correct: boolean;
    pointsEarned: number;
};

// One saved submission. The Quiz List's "latest scores" call leaves `answers` out.
export type Attempt = {
    _id: string;
    quiz: string;
    user: string;
    course: string;
    attemptNumber: number;
    answers?: GradedAnswer[];
    score: number;
    maxScore: number;
    submittedAt: string;
};

// The right answer per question id, only sent when the quiz's "Show Correct Answers" setting allows.
export type AnswerKey = Record<string, { choice?: string; value?: boolean; possibleAnswers?: string[] }>;

// What "submit" and "latest attempt" return.
export type AttemptResult = {
    attempt: Attempt | null;
    attemptsUsed: number;
    attemptsAllowed: number;
    answerKey: AnswerKey | null;
};

type QuizzesStore = {
    quizzes: Quiz[];
    setQuizzes: (quizzes: Quiz[]) => void;
    addQuiz: (quiz: Quiz) => void;
    updateQuiz: (quiz: Quiz) => void;
    deleteQuiz: (quizId: string) => void;
    upsertQuiz: (quiz: Quiz) => void;
};

export const useQuizzesStore = create<QuizzesStore>((set) => ({
    quizzes: [],
    // Replace the whole list (after loading a course's quizzes from the server).
    setQuizzes: (quizzes) => set({ quizzes }),
    // Append one quiz (after "+ Quiz" created it on the server).
    addQuiz: (quiz) => set((state) => ({ quizzes: [...state.quizzes, quiz] })),
    // Swap in the saved version of one quiz (after Save or Publish), matched by _id.
    updateQuiz: (quiz) =>
        set((state) => ({
            quizzes: state.quizzes.map((current) => (current._id === quiz._id ? quiz : current)),
        })),
    // "Update or insert": merge into the quiz with the same _id, or add it if the store doesn't have it
    // (a page opened directly by its address). Used by Quiz Details and the editor so the breadcrumb
    // can show the title.
    upsertQuiz: (quiz) =>
        set((state) =>
            state.quizzes.some((current) => current._id === quiz._id)
                ? { quizzes: state.quizzes.map((current) => (current._id === quiz._id ? { ...current, ...quiz } : current)) }
                : { quizzes: [...state.quizzes, quiz] },
        ),
    // Drop one quiz (after the server deleted it).
    deleteQuiz: (quizId) =>
        set((state) => ({ quizzes: state.quizzes.filter((quiz) => quiz._id !== quizId) })),
}));
