"use client";

import { useState } from "react";
import RichTextEditor from "../../../../../../components/RichTextEditor";
import type { Question, QuestionType } from "../../../../../../store/quizzesStore";
import { QUESTION_TYPE_LABELS } from "../../../quizLabels";
import FillInBlankEditor from "./FillInBlankEditor";
import MultipleChoiceEditor from "./MultipleChoiceEditor";
import { cleanQuestion, questionProblems, withType } from "./questionRules";
import TrueFalseEditor from "./TrueFalseEditor";

// What each type asks the teacher to do (Canvas shows the same kind of hint above the question).
const INSTRUCTIONS: Record<QuestionType, string> = {
    MULTIPLE_CHOICE: "Enter your question and multiple answers, then select the one correct answer.",
    TRUE_FALSE: "Enter your question text, then select if True or False is the correct answer.",
    FILL_IN_BLANK:
        "Enter your question text, then define all possible correct answers for the blank. Students will see the question followed by a small text box to type their answer.",
};

// One question in edit mode (T36, T38-T41). The parts every type has are here: title, type dropdown,
// points, question text and the Cancel / Update Question buttons. The answers part comes from the
// editor for the question's type.
//
// It edits its OWN copy of the question (`working`). Nothing reaches the quiz until Update Question,
// so Cancel simply throws the copy away.
export default function QuestionEditor({
    question,
    onUpdate,
    onCancel,
}: {
    question: Question;
    onUpdate: (question: Question) => void;
    onCancel: () => void;
}) {
    // structuredClone makes a deep copy, so editing a choice here can't change the quiz's choice objects.
    const [working, setWorking] = useState<Question>(() => structuredClone(question));
    const change = (fields: Partial<Question>) => setWorking((current) => ({ ...current, ...fields }));
    const problems = questionProblems(working);
    const id = working._id;

    return (
        <div className="wd-question-editor rounded border border-neutral-300 bg-white" data-question-id={id}>
            {/* Header: title, type and points, like Canvas */}
            <div className="flex flex-wrap items-center gap-3 border-b border-neutral-300 bg-neutral-100 px-4 py-3">
                <input
                    aria-label="Question title"
                    className="wd-question-title w-48 rounded border border-neutral-300 bg-white px-2 py-1.5"
                    value={working.title}
                    onChange={(e) => change({ title: e.target.value })}
                />
                {/* T36: picking a type keeps the title, points and question text */}
                <select
                    aria-label="Question type"
                    className="wd-question-type rounded border border-neutral-300 bg-white px-2 py-1.5"
                    value={working.type}
                    onChange={(e) => setWorking((current) => withType(current, e.target.value as QuestionType))}
                >
                    {Object.entries(QUESTION_TYPE_LABELS).map(([code, words]) => (
                        <option key={code} value={code}>
                            {words}
                        </option>
                    ))}
                </select>
                <label className="ml-auto flex items-center gap-2">
                    pts:
                    <input
                        type="number"
                        min={0}
                        aria-label="Points"
                        className="wd-question-points w-20 rounded border border-neutral-300 bg-white px-2 py-1.5"
                        // valueAsNumber is NaN for an empty box; show that as empty (validation catches it).
                        value={Number.isNaN(working.points) ? "" : working.points}
                        onChange={(e) => change({ points: e.target.valueAsNumber })}
                    />
                </label>
            </div>

            <div className="space-y-4 p-4">
                <p className="m-0 text-sm text-neutral-600">{INSTRUCTIONS[working.type]}</p>

                <div>
                    <p id={`wd-question-text-label-${id}`} className="mb-1 font-semibold">
                        Question:
                    </p>
                    <RichTextEditor
                        id={`wd-question-text-${id}`}
                        labelledBy={`wd-question-text-label-${id}`}
                        value={working.question}
                        onChange={(html) => change({ question: html })}
                    />
                </div>

                <div>
                    <p className="mb-2 font-semibold">Answers:</p>
                    {working.type === "MULTIPLE_CHOICE" && <MultipleChoiceEditor question={working} change={change} />}
                    {working.type === "TRUE_FALSE" && <TrueFalseEditor question={working} change={change} />}
                    {working.type === "FILL_IN_BLANK" && <FillInBlankEditor question={working} change={change} />}
                </div>

                {problems.length > 0 && (
                    <ul className="wd-question-problems list-disc pl-5 text-sm text-red-600">
                        {problems.map((problem) => (
                            <li key={problem}>{problem}</li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="flex justify-end gap-2 border-t border-neutral-300 px-4 py-3">
                <button
                    type="button"
                    className="wd-question-cancel rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
                    onClick={onCancel}
                >
                    Cancel
                </button>
                <button
                    type="button"
                    className="wd-question-update rounded border-0 bg-red-600 px-3 py-1.5 font-medium text-white disabled:opacity-50"
                    disabled={problems.length > 0}
                    onClick={() => onUpdate(cleanQuestion(working))}
                >
                    Update Question
                </button>
            </div>
        </div>
    );
}
