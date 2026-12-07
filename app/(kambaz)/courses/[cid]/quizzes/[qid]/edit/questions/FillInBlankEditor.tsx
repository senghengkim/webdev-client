"use client";

import { FaPlus, FaTrash } from "react-icons/fa";
import type { AnswerEditorProps } from "./questionRules";

// T41: every answer that counts as correct for the blank (e.g. "4" and "four"), plus whether
// upper/lower case matters. A student's answer is right if it matches ANY of these.
export default function FillInBlankEditor({ question, change }: AnswerEditorProps) {
    const answers = question.possibleAnswers ?? [];
    // Replace / remove the answer at one position. (Answers are plain strings without ids, so we go by
    // position.)
    const setAnswer = (index: number, text: string) =>
        change({ possibleAnswers: answers.map((answer, i) => (i === index ? text : answer)) });
    const removeAnswer = (index: number) => change({ possibleAnswers: answers.filter((_, i) => i !== index) });

    return (
        <div className="space-y-3">
            {answers.map((answer, index) => (
                <div key={index} className="wd-possible-answer flex items-center gap-3">
                    <span className="w-44 shrink-0 text-sm text-neutral-600">Possible Answer</span>
                    <input
                        aria-label={`Possible answer ${index + 1}`}
                        className="wd-possible-answer-text flex-1 rounded border border-neutral-300 px-2 py-1.5"
                        value={answer}
                        onChange={(e) => setAnswer(index, e.target.value)}
                    />
                    <button
                        type="button"
                        aria-label={`Remove possible answer ${index + 1}`}
                        title="Remove this answer"
                        className="wd-possible-answer-remove rounded border-0 bg-transparent p-2 text-neutral-500 hover:bg-neutral-100 hover:text-red-600"
                        onClick={() => removeAnswer(index)}
                    >
                        <FaTrash />
                    </button>
                </div>
            ))}
            <div className="flex items-center justify-between gap-3">
                <label className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        className="wd-case-insensitive"
                        checked={question.caseInsensitive ?? true}
                        onChange={(e) => change({ caseInsensitive: e.target.checked })}
                    />
                    Case insensitive
                    <span className="text-sm text-neutral-500">(&quot;paris&quot; counts as &quot;Paris&quot;)</span>
                </label>
                <button
                    type="button"
                    className="wd-add-possible-answer flex items-center gap-1 rounded border-0 bg-transparent px-2 py-1 text-red-600 hover:bg-neutral-100"
                    onClick={() => change({ possibleAnswers: [...answers, ""] })}
                >
                    <FaPlus /> Add Another Answer
                </button>
            </div>
        </div>
    );
}
