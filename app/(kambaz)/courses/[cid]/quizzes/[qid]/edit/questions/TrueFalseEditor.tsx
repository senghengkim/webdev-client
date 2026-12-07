"use client";

import { FaArrowRight } from "react-icons/fa";
import type { AnswerEditorProps } from "./questionRules";

// T40: the answer of a true/false question is one boolean, `correctAnswer`. Two radio buttons (same
// `name`, so only one can be picked) set it to true or false.
export default function TrueFalseEditor({ question, change }: AnswerEditorProps) {
    return (
        <div className="space-y-3">
            {[true, false].map((value) => {
                const correct = question.correctAnswer === value;
                return (
                    <label
                        key={String(value)}
                        className={`flex w-fit cursor-pointer items-center gap-2 ${
                            correct ? "font-semibold text-green-700" : "text-neutral-700"
                        }`}
                    >
                        <input
                            type="radio"
                            name={`true-false-${question._id}`}
                            className={value ? "wd-true" : "wd-false"}
                            checked={correct}
                            onChange={() => change({ correctAnswer: value })}
                        />
                        {correct && <FaArrowRight aria-hidden />}
                        {value ? "True" : "False"}
                        {correct && <span className="text-sm font-normal">(correct answer)</span>}
                    </label>
                );
            })}
        </div>
    );
}
