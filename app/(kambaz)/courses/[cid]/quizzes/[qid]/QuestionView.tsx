"use client";

import { FaCheck, FaTimes } from "react-icons/fa";
import RichTextView from "../../../../components/RichTextView";
import type { AnswerKey, Choice, GradedAnswer, Question } from "../../../../store/quizzesStore";

type Answer = string | boolean | undefined;

// One question as a student sees it (T42): number, points, the question text, and the inputs to answer
// it (radios for multiple choice and true/false, a text box for fill in the blank).
//
// With `graded` it shows the RESULT instead (T44, T48): inputs locked, the card green with ✓ when the
// answer was right, red with ✗ when it was wrong, and, when `correct` (the answer key) is given, the
// right answer marked too.
export default function QuestionView({
    question,
    number,
    answer,
    onAnswer,
    choices,
    graded,
    correct,
}: {
    question: Question;
    number: number;
    answer: Answer;
    onAnswer?: (answer: string | boolean) => void; // missing = read-only
    choices?: Choice[]; // multiple choice: the order to show the choices in (shuffled or not)
    graded?: GradedAnswer;
    correct?: AnswerKey[string];
}) {
    const readOnly = !onAnswer || !!graded;
    const name = `answer-${question._id}`;
    const points = Number(question.points) || 0;

    // Colors of the card's border and header once graded.
    const border = !graded ? "border-neutral-300" : graded.correct ? "border-green-600" : "border-red-600";
    const header = !graded ? "bg-neutral-100" : graded.correct ? "bg-green-50" : "bg-red-50";

    // One answer row (a choice, or True / False). In results, the student's pick and the right answer
    // get colors and a word on the right so they're clear without color too.
    const option = (key: string, label: string, chosen: boolean, isRight: boolean | undefined, select: () => void) => {
        let tone = "border-transparent";
        let note = "";
        if (graded && chosen) {
            tone = graded.correct ? "border-green-600 bg-green-50" : "border-red-600 bg-red-50";
            note = graded.correct ? "Your answer ✓" : "Your answer ✗";
        } else if (graded && isRight) {
            tone = "border-green-600";
            note = "Correct answer";
        }
        return (
            <label
                key={key}
                className={`flex items-center gap-3 rounded border px-3 py-2 ${tone} ${
                    readOnly ? "" : "cursor-pointer hover:bg-neutral-50"
                }`}
            >
                <input type="radio" name={name} checked={chosen} disabled={readOnly} onChange={select} />
                <span className="flex-1">{label}</span>
                {note && (
                    <span className={`text-sm font-semibold ${note.includes("✗") ? "text-red-700" : "text-green-700"}`}>
                        {note}
                    </span>
                )}
            </label>
        );
    };

    return (
        <section
            id={`question-${question._id}`}
            className={`wd-question-view rounded border ${border} bg-white`}
            aria-label={`Question ${number}`}
        >
            <div className={`flex items-center justify-between gap-3 border-b ${border} ${header} px-4 py-2`}>
                <span className="flex items-center gap-2 font-semibold">
                    {graded && (graded.correct ? <FaCheck className="text-green-700" aria-label="Correct" /> : <FaTimes className="text-red-700" aria-label="Incorrect" />)}
                    Question {number}
                </span>
                <span className="text-sm text-neutral-600">
                    {graded ? `${graded.pointsEarned} / ${points}` : points} {points === 1 ? "pt" : "pts"}
                </span>
            </div>

            <div className="space-y-3 p-4">
                {question.question ? <RichTextView html={question.question} /> : <p className="m-0 text-neutral-400 italic">(No question text)</p>}

                {question.type === "MULTIPLE_CHOICE" && (
                    <div className="space-y-1 border-t border-neutral-200 pt-3">
                        {(choices ?? question.choices ?? []).map((choice) =>
                            option(choice._id, choice.text, answer === choice._id, correct?.choice === choice._id, () => onAnswer?.(choice._id)),
                        )}
                    </div>
                )}

                {question.type === "TRUE_FALSE" && (
                    <div className="space-y-1 border-t border-neutral-200 pt-3">
                        {[true, false].map((value) =>
                            option(String(value), value ? "True" : "False", answer === value, correct?.value === value, () => onAnswer?.(value)),
                        )}
                    </div>
                )}

                {question.type === "FILL_IN_BLANK" && (
                    <div className="space-y-2 border-t border-neutral-200 pt-3">
                        <input
                            aria-label={`Answer for question ${number}`}
                            className={`w-full max-w-sm rounded border px-3 py-2 ${
                                !graded ? "border-neutral-300" : graded.correct ? "border-green-600 bg-green-50" : "border-red-600 bg-red-50"
                            }`}
                            value={typeof answer === "string" ? answer : ""}
                            disabled={readOnly}
                            placeholder={readOnly ? "(no answer)" : "Type your answer"}
                            onChange={(e) => onAnswer?.(e.target.value)}
                        />
                        {graded && correct?.possibleAnswers && (
                            <div className="flex flex-wrap items-center gap-2 text-sm">
                                <span className="text-neutral-600">Correct answers:</span>
                                {correct.possibleAnswers.map((text, index) => (
                                    <span key={index} className="rounded border border-green-600 bg-green-50 px-2 py-0.5 font-semibold text-green-700">
                                        {text}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {graded && (answer === undefined || answer === "") && <p className="m-0 text-sm text-red-700">Not answered</p>}
            </div>
        </section>
    );
}
