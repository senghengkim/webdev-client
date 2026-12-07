"use client";

import { FaCheck, FaPencilAlt, FaTrash } from "react-icons/fa";
import RichTextView from "../../../../../../components/RichTextView";
import type { Question } from "../../../../../../store/quizzesStore";
import { QUESTION_TYPE_LABELS } from "../../../quizLabels";

// T35: a question that is NOT being edited: its title, type, points, text and answers (the correct
// one marked), with Edit and Delete buttons.
export default function QuestionPreview({
    question,
    onEdit,
    onDelete,
}: {
    question: Question;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const correct = "flex items-center gap-2 font-semibold text-green-700";
    const other = "flex items-center gap-2 text-neutral-700";

    return (
        <div className="wd-question-preview rounded border border-neutral-300 bg-white" data-question-id={question._id}>
            <div className="flex items-center justify-between gap-3 border-b border-neutral-300 bg-neutral-100 px-4 py-2">
                <span className="font-semibold">{question.title}</span>
                <span className="text-sm text-neutral-600">
                    {QUESTION_TYPE_LABELS[question.type]} · {question.points} {question.points === 1 ? "pt" : "pts"}
                </span>
            </div>

            <div className="space-y-3 p-4">
                {question.question ? (
                    <RichTextView html={question.question} />
                ) : (
                    <p className="m-0 text-neutral-400 italic">No question text yet</p>
                )}

                {question.type === "MULTIPLE_CHOICE" && (
                    <ul className="m-0 list-none space-y-1 p-0">
                        {(question.choices ?? []).map((choice) => (
                            <li key={choice._id} className={choice.correct ? correct : other}>
                                <span className="w-4">{choice.correct && <FaCheck aria-label="Correct answer" />}</span>
                                {choice.text}
                            </li>
                        ))}
                    </ul>
                )}
                {question.type === "TRUE_FALSE" && (
                    <ul className="m-0 list-none space-y-1 p-0">
                        {[true, false].map((value) => (
                            <li key={String(value)} className={question.correctAnswer === value ? correct : other}>
                                <span className="w-4">
                                    {question.correctAnswer === value && <FaCheck aria-label="Correct answer" />}
                                </span>
                                {value ? "True" : "False"}
                            </li>
                        ))}
                    </ul>
                )}
                {question.type === "FILL_IN_BLANK" && (
                    // Each accepted answer in its own box: a comma-separated list would be confusing when
                    // an answer itself has a comma ("Paris, France").
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="text-neutral-600">Accepted answers:</span>
                        {(question.possibleAnswers ?? []).map((answer, index) => (
                            <span
                                key={index}
                                className="rounded border border-green-600 bg-green-50 px-2 py-0.5 font-semibold text-green-700"
                            >
                                {answer}
                            </span>
                        ))}
                        <span className="text-neutral-500">
                            {question.caseInsensitive ? "(case insensitive)" : "(case sensitive)"}
                        </span>
                    </div>
                )}
            </div>

            <div className="flex justify-end gap-2 border-t border-neutral-300 px-4 py-2">
                <button
                    type="button"
                    aria-label={`Edit ${question.title}`}
                    className="wd-question-edit flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1"
                    onClick={onEdit}
                >
                    <FaPencilAlt /> Edit
                </button>
                <button
                    type="button"
                    aria-label={`Delete ${question.title}`}
                    className="wd-question-delete flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1 text-red-600"
                    onClick={onDelete}
                >
                    <FaTrash /> Delete
                </button>
            </div>
        </div>
    );
}
