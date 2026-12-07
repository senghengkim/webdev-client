import type { Choice, Question, QuestionType } from "../../../../../../store/quizzesStore";

// Plain functions about questions (no React), shared by the question editors.

// A new answer option for a multiple-choice question. Every choice gets its own id so React can keep
// track of the rows, and so the server can tell which choice a student picked.
export const newChoice = (text = "", correct = false): Choice => ({ _id: crypto.randomUUID(), text, correct });

// T35: what "+ New Question" adds. Multiple choice is the default type, with two empty answers (the
// first one marked correct). The other types' fields are filled in too, so switching type just works.
export function newQuestion(number: number): Question {
    return {
        _id: crypto.randomUUID(),
        type: "MULTIPLE_CHOICE",
        title: `Question ${number}`,
        points: 1,
        question: "",
        choices: [newChoice("", true), newChoice()],
        correctAnswer: true,
        possibleAnswers: [""],
        caseInsensitive: true,
    };
}

// T36: change a question's type. Title, points and question text stay. The answers of the other types
// are kept too (so switching back and forth by accident loses nothing); missing ones get defaults.
export function withType(question: Question, type: QuestionType): Question {
    const next: Question = { ...question, type };
    if (type === "MULTIPLE_CHOICE" && (next.choices?.length ?? 0) < 2) {
        next.choices = [newChoice("", true), newChoice()];
    }
    if (type === "TRUE_FALSE" && typeof next.correctAnswer !== "boolean") next.correctAnswer = true;
    if (type === "FILL_IN_BLANK") {
        if (!next.possibleAnswers?.length) next.possibleAnswers = [""];
        if (typeof next.caseInsensitive !== "boolean") next.caseInsensitive = true;
    }
    return next;
}

// What's wrong with the question, in words. "Update Question" stays disabled until this is empty.
export function questionProblems(question: Question): string[] {
    const problems: string[] = [];
    if (!question.title.trim()) problems.push("Give the question a title.");
    if (!Number.isFinite(question.points) || question.points < 0) problems.push("Points must be a number, 0 or more.");

    if (question.type === "MULTIPLE_CHOICE") {
        const choices = question.choices ?? [];
        if (choices.length < 2) problems.push("Add at least two answers.");
        if (choices.some((choice) => !choice.text.trim())) problems.push("Fill in every answer, or remove the empty ones.");
        if (choices.filter((choice) => choice.correct).length !== 1) problems.push("Pick the one correct answer.");
    }
    if (question.type === "FILL_IN_BLANK" && !(question.possibleAnswers ?? []).some((answer) => answer.trim())) {
        problems.push("Add at least one possible answer.");
    }
    return problems;
}

// What "Update Question" writes into the quiz: spaces trimmed, empty fill-in-the-blank boxes dropped.
export function cleanQuestion(question: Question): Question {
    return {
        ...question,
        title: question.title.trim(),
        choices: (question.choices ?? []).map((choice) => ({ ...choice, text: choice.text.trim() })),
        possibleAnswers: (question.possibleAnswers ?? []).map((answer) => answer.trim()).filter(Boolean),
    };
}

// The props every answer editor (multiple choice / true-false / fill in the blank) gets: the question
// being edited, and `change` to update some of its fields, e.g. change({ correctAnswer: false }).
export type AnswerEditorProps = {
    question: Question;
    change: (fields: Partial<Question>) => void;
};
