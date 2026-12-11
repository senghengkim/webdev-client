"use client";

import { useState } from "react";
import { FaPlus } from "react-icons/fa";
import type { Question, Quiz } from "../../../../../store/quizzesStore";
import type { SetField } from "./DetailsEditor";
import QuestionEditor from "./questions/QuestionEditor";
import QuestionPreview from "./questions/QuestionPreview";
import { newQuestion } from "./questions/questionRules";
import confirmAfterPaint from "../../confirmAfterPaint";

// The Questions tab of the quiz editor (T35). It shows every question of the DRAFT, each either as a
// preview (with Edit / Delete) or open in a QuestionEditor.
//
// Two levels of "save":
//  - Update Question puts one question's changes into the draft (the quiz being edited in the page).
//  - The page's Save button sends the whole draft, questions included, to the server (T38).
// So Cancel on a question drops that question's changes; the page's Cancel drops everything.
export default function QuestionsEditor({
    draft,
    set,
    editingIds,
    setEditingIds,
}: {
    draft: Quiz;
    set: SetField;
    editingIds: string[]; // which questions are open in edit mode (the page needs this for its Save check)
    setEditingIds: (update: (ids: string[]) => string[]) => void;
}) {
    const questions = draft.questions ?? [];
    // Questions added with "+ New Question" that were never updated. Cancel removes them again instead
    // of leaving an empty question behind (like Canvas).
    const [newIds, setNewIds] = useState<string[]>([]);

    const close = (id: string) => {
        setEditingIds((ids) => ids.filter((other) => other !== id));
        setNewIds((ids) => ids.filter((other) => other !== id));
    };

    // T35: add a multiple-choice question at the bottom and open it for editing.
    const addQuestion = () => {
        const question = newQuestion(questions.length + 1);
        set("questions", [...questions, question]);
        setEditingIds((ids) => [...ids, question._id]);
        setNewIds((ids) => [...ids, question._id]);
    };

    // Update Question: swap the edited copy into the draft, then show it as a preview again.
    const updateQuestion = (updated: Question) => {
        set("questions", questions.map((question) => (question._id === updated._id ? updated : question)));
        close(updated._id);
    };

    // Cancel: forget the edits. A brand-new question that was never updated disappears.
    const cancelQuestion = (id: string) => {
        if (newIds.includes(id)) set("questions", questions.filter((question) => question._id !== id));
        close(id);
    };

    const deleteQuestion = async (question: Question) => {
        if (!(await confirmAfterPaint(`Delete "${question.title}"? (It's only gone for good once you Save the quiz.)`))) return;
        set("questions", questions.filter((other) => other._id !== question._id));
        close(question._id);
    };

    return (
        <div id="wd-quiz-questions-editor" className="space-y-4">
            {questions.length === 0 && (
                <p id="wd-quiz-no-questions" className="rounded border border-dashed border-neutral-300 p-6 text-center text-neutral-500">
                    No questions yet. Click &quot;+ New Question&quot; to add one.
                </p>
            )}

            {questions.map((question) =>
                editingIds.includes(question._id) ? (
                    <QuestionEditor
                        key={question._id}
                        question={question}
                        onUpdate={updateQuestion}
                        onCancel={() => cancelQuestion(question._id)}
                    />
                ) : (
                    <QuestionPreview
                        key={question._id}
                        question={question}
                        onEdit={() => setEditingIds((ids) => [...ids, question._id])}
                        onDelete={() => deleteQuestion(question)}
                    />
                ),
            )}

            <div className="flex justify-center">
                <button
                    type="button"
                    id="wd-quiz-new-question"
                    className="flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 hover:bg-neutral-200"
                    onClick={addQuestion}
                >
                    <FaPlus /> New Question
                </button>
            </div>
        </div>
    );
}
