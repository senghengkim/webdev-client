import type { Question, Quiz } from "./dao";
import type { GradedAnswer } from "../Attempts/dao";

// What the browser sends when a student submits: questionId -> their answer.
//   multiple choice -> the chosen choice's _id (string)
//   true/false      -> true or false
//   fill in blank   -> the text they typed
export type SubmittedAnswers = Record<string, string | boolean | undefined>;

// "  Paris " and "paris" should match when the question is case-insensitive.
const normalize = (text: string, caseInsensitive: boolean) =>
    caseInsensitive ? text.trim().toLowerCase() : text.trim();

// Grade one question. Returns the answer as it will be stored in the attempt.
function gradeQuestion(q: Question, given: string | boolean | undefined): GradedAnswer {
    const base = { question: q._id, correct: false, pointsEarned: 0 };
    let graded: GradedAnswer;
    switch (q.type) {
        case "MULTIPLE_CHOICE": {
            const choice = typeof given === "string" ? given : undefined;
            // Right if the chosen choice is the one marked correct.
            const correct = !!choice && q.choices.some((c) => c._id === choice && c.correct);
            graded = { ...base, choice, correct };
            break;
        }
        case "TRUE_FALSE": {
            // Accept a real boolean or the strings "true"/"false" (form values are often strings).
            const value = given === true || given === "true" ? true : given === false || given === "false" ? false : undefined;
            graded = { ...base, value, correct: value !== undefined && value === q.correctAnswer };
            break;
        }
        case "FILL_IN_BLANK": {
            const text = typeof given === "string" ? given : undefined;
            const accepted = (q.possibleAnswers ?? [])
                .filter((a) => a.trim() !== "") // ignore empty answer boxes
                .map((a) => normalize(a, q.caseInsensitive));
            const correct = !!text && text.trim() !== "" && accepted.includes(normalize(text, q.caseInsensitive));
            graded = { ...base, text, correct };
            break;
        }
        default:
            graded = base;
    }
    // A question left blank is simply wrong: 0 points.
    graded.pointsEarned = graded.correct ? Number(q.points) || 0 : 0;
    return graded;
}

// Grade a whole submission. Runs on the server, using the full quiz from the database, so a student
// can't send a fake score: the browser only sends answers, never "I got 10/10".
export function gradeQuiz(quiz: Quiz, answers: SubmittedAnswers = {}) {
    const graded = quiz.questions.map((q) => gradeQuestion(q, answers[q._id]));
    const score = graded.reduce((total, a) => total + a.pointsEarned, 0);
    const maxScore = quiz.questions.reduce((total, q) => total + (Number(q.points) || 0), 0);
    return { answers: graded, score, maxScore };
}

// The answer key, per question: what a student may see once the quiz allows it (showCorrectAnswers).
export function answerKey(quiz: Quiz) {
    return Object.fromEntries(
        quiz.questions.map((q) => [
            q._id,
            q.type === "MULTIPLE_CHOICE"
                ? { choice: q.choices.find((c) => c.correct)?._id }
                : q.type === "TRUE_FALSE"
                  ? { value: q.correctAnswer }
                  : { possibleAnswers: q.possibleAnswers.filter((a) => a.trim() !== "") },
        ])
    );
}
