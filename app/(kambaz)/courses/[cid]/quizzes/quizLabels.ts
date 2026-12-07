import type {
    AssignmentGroup,
    QuestionType,
    Quiz,
    QuizType,
    ShowCorrectAnswers,
} from "../../../store/quizzesStore";

// The server stores settings as codes (GRADED_QUIZ, AFTER_LAST_ATTEMPT, ...). These turn them into the
// words people read. Record<QuizType, string> makes TypeScript complain if a code is ever missing here.
// The quiz editor (T30, T31) will use the same lists for its dropdowns.

export const QUIZ_TYPE_LABELS: Record<QuizType, string> = {
    GRADED_QUIZ: "Graded Quiz",
    PRACTICE_QUIZ: "Practice Quiz",
    GRADED_SURVEY: "Graded Survey",
    UNGRADED_SURVEY: "Ungraded Survey",
};

export const ASSIGNMENT_GROUP_LABELS: Record<AssignmentGroup, string> = {
    QUIZZES: "Quizzes",
    EXAMS: "Exams",
    ASSIGNMENTS: "Assignments",
    PROJECT: "Project",
};

export const SHOW_CORRECT_ANSWERS_LABELS: Record<ShowCorrectAnswers, string> = {
    IMMEDIATELY: "Immediately",
    AFTER_LAST_ATTEMPT: "After the last attempt",
    AFTER_DUE_DATE: "After the due date",
    NEVER: "Never",
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
    MULTIPLE_CHOICE: "Multiple Choice",
    TRUE_FALSE: "True/False",
    FILL_IN_BLANK: "Fill in the Blank",
};

export const yesNo = (value: boolean) => (value ? "Yes" : "No");

// T25: the quiz is worth the sum of its questions' points. The server already stores that sum on every
// save; when the questions are here we add them up again, so the page can never show a stale total.
export function quizPoints(quiz: Pick<Quiz, "points" | "questions">): number {
    return quiz.questions ? quiz.questions.reduce((sum, question) => sum + (question.points || 0), 0) : quiz.points;
}

// How many times a student may take the quiz. Same rule as the server (Attempts/routes.ts).
export function attemptsAllowed(quiz: Pick<Quiz, "multipleAttempts" | "howManyAttempts">): number {
    return quiz.multipleAttempts ? Math.max(1, quiz.howManyAttempts || 1) : 1;
}

// "20 Minutes", "1 Minute", or "No time limit" for 0.
export function timeLimitLabel(minutes: number): string {
    if (!minutes) return "No time limit";
    return `${minutes} ${minutes === 1 ? "Minute" : "Minutes"}`;
}
