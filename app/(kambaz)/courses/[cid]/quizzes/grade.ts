import type { AnswerKey, GradedAnswer, Question, Quiz, SubmittedAnswers } from "../../../store/quizzesStore";

// T44: grading in the BROWSER, for the faculty Preview only. It is a copy of the server's
// webdev-server/Kambaz/Quizzes/grade.ts, so a preview is graded exactly like a real attempt.
// Students never use this: their answers are graded on the server (they don't even receive the right
// answers, and a score computed in the browser could be faked). Preview is never saved, so for faculty,
// who already have the answer key, grading here is fine.

// "  Paris " and "paris" should match when the question is case-insensitive.
const normalize = (text: string, caseInsensitive: boolean) =>
    caseInsensitive ? text.trim().toLowerCase() : text.trim();

function gradeQuestion(question: Question, given: string | boolean | undefined): GradedAnswer {
    const base = { question: question._id, correct: false, pointsEarned: 0 };
    let graded: GradedAnswer;
    switch (question.type) {
        case "MULTIPLE_CHOICE": {
            const choice = typeof given === "string" ? given : undefined;
            const correct = !!choice && (question.choices ?? []).some((c) => c._id === choice && c.correct);
            graded = { ...base, choice, correct };
            break;
        }
        case "TRUE_FALSE": {
            const value = typeof given === "boolean" ? given : undefined;
            graded = { ...base, value, correct: value !== undefined && value === question.correctAnswer };
            break;
        }
        case "FILL_IN_BLANK": {
            const text = typeof given === "string" ? given : undefined;
            const caseInsensitive = question.caseInsensitive ?? true;
            const accepted = (question.possibleAnswers ?? [])
                .filter((answer) => answer.trim() !== "")
                .map((answer) => normalize(answer, caseInsensitive));
            const correct = !!text && text.trim() !== "" && accepted.includes(normalize(text, caseInsensitive));
            graded = { ...base, text, correct };
            break;
        }
        default:
            graded = base;
    }
    // A question left blank is simply wrong: 0 points.
    graded.pointsEarned = graded.correct ? Number(question.points) || 0 : 0;
    return graded;
}

// Grade a whole quiz: one GradedAnswer per question, the score, and the most you could get.
export function gradeQuiz(quiz: Quiz, answers: SubmittedAnswers) {
    const questions = quiz.questions ?? [];
    const graded = questions.map((question) => gradeQuestion(question, answers[question._id]));
    const score = graded.reduce((total, answer) => total + answer.pointsEarned, 0);
    const maxScore = questions.reduce((total, question) => total + (Number(question.points) || 0), 0);
    return { answers: graded, score, maxScore };
}

// The right answer per question, in the same shape the server sends students (when they're allowed).
export function answerKey(quiz: Quiz): AnswerKey {
    return Object.fromEntries(
        (quiz.questions ?? []).map((question) => [
            question._id,
            question.type === "MULTIPLE_CHOICE"
                ? { choice: (question.choices ?? []).find((choice) => choice.correct)?._id }
                : question.type === "TRUE_FALSE"
                  ? { value: question.correctAnswer }
                  : { possibleAnswers: (question.possibleAnswers ?? []).filter((answer) => answer.trim() !== "") },
        ]),
    );
}
