"use client";

import { FaArrowRight, FaPlus, FaTrash } from "react-icons/fa";
import { newChoice, type AnswerEditorProps } from "./questionRules";

// T39: the answers of a multiple-choice question. Each answer is a row: a radio button (picked = the
// correct answer), the answer text, and a trash button. "+ Add Another Answer" adds a row.
// All the radios share one `name`, so the browser lets only one be picked at a time.
export default function MultipleChoiceEditor({ question, change }: AnswerEditorProps) {
    const choices = question.choices ?? [];

    return (
        <div className="space-y-3">
            {choices.map((choice, index) => (
                <div key={choice._id} className="wd-choice flex items-center gap-3">
                    <label
                        className={`flex w-44 shrink-0 cursor-pointer items-center gap-2 text-sm ${
                            choice.correct ? "font-semibold text-green-700" : "text-neutral-600"
                        }`}
                    >
                        <input
                            type="radio"
                            name={`correct-${question._id}`}
                            className="wd-choice-correct"
                            checked={choice.correct}
                            // Picking this one makes it the only correct answer.
                            onChange={() =>
                                change({ choices: choices.map((other) => ({ ...other, correct: other._id === choice._id })) })
                            }
                        />
                        {choice.correct && <FaArrowRight aria-hidden />}
                        {choice.correct ? "Correct Answer" : "Possible Answer"}
                    </label>
                    <input
                        aria-label={`Answer ${index + 1}`}
                        className={`wd-choice-text flex-1 rounded border px-2 py-1.5 ${
                            choice.correct ? "border-green-600" : "border-neutral-300"
                        }`}
                        value={choice.text}
                        onChange={(e) =>
                            change({
                                choices: choices.map((other) =>
                                    other._id === choice._id ? { ...other, text: e.target.value } : other,
                                ),
                            })
                        }
                    />
                    <button
                        type="button"
                        aria-label={`Remove answer ${index + 1}`}
                        title="Remove this answer"
                        className="wd-choice-remove rounded border-0 bg-transparent p-2 text-neutral-500 hover:bg-neutral-100 hover:text-red-600"
                        onClick={() => change({ choices: choices.filter((other) => other._id !== choice._id) })}
                    >
                        <FaTrash />
                    </button>
                </div>
            ))}
            <div className="flex justify-end">
                <button
                    type="button"
                    className="wd-add-choice flex items-center gap-1 rounded border-0 bg-transparent px-2 py-1 text-red-600 hover:bg-neutral-100"
                    onClick={() => change({ choices: [...choices, newChoice()] })}
                >
                    <FaPlus /> Add Another Answer
                </button>
            </div>
        </div>
    );
}
