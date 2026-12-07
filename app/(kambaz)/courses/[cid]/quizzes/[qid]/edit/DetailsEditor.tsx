"use client";

import { useState } from "react";
import RichTextEditor from "../../../../../components/RichTextEditor";
import type {
    AssignmentGroup,
    Quiz,
    QuizType,
    ShowCorrectAnswers,
} from "../../../../../store/quizzesStore";
import { fromLocalInput, toLocalInput } from "../../quizDates";
import { ASSIGNMENT_GROUP_LABELS, QUIZ_TYPE_LABELS, SHOW_CORRECT_ANSWERS_LABELS } from "../../quizLabels";

// The function the editor page gives us to change one field of the draft, e.g. set("title", "Week 1").
// <K extends keyof Quiz> ties the two together, so set("timeLimit", "abc") is a TypeScript error.
export type SetField = <K extends keyof Quiz>(field: K, value: Quiz[K]) => void;

// The Details tab of the quiz editor (T29-T33). Every input shows a field of the draft and changes it
// through `set`. Nothing is saved here; the page's Save buttons send the whole draft to the server.
export default function DetailsEditor({ draft, set }: { draft: Quiz; set: SetField }) {
    // When "Time Limit" is unticked the quiz stores 0 minutes. Remember the last number so ticking it
    // again brings it back instead of resetting to 20.
    const [lastMinutes, setLastMinutes] = useState(draft.timeLimit > 0 ? draft.timeLimit : 20);
    const timeLimitOn = draft.timeLimit !== 0; // NaN (box emptied while typing) still counts as "on"

    // <input type="number">: valueAsNumber is NaN when the box is empty. Show NaN as an empty box; the
    // page refuses to save until a real number is typed.
    const numberValue = (n: number) => (Number.isNaN(n) ? "" : n);

    const label = "block text-right font-medium pt-1.5";
    const input = "rounded border border-neutral-300 px-2 py-1.5";
    const check = "flex items-center gap-2";

    return (
        <div id="wd-quiz-details-editor" className="space-y-5">
            {/* T29: Title and Description */}
            <div>
                <label htmlFor="wd-quiz-title-input" className="mb-1 block font-medium">
                    Title
                </label>
                <input
                    id="wd-quiz-title-input"
                    className={`w-full ${input}`}
                    value={draft.title}
                    onChange={(e) => set("title", e.target.value)}
                />
            </div>
            <div>
                <p id="wd-quiz-description-label" className="mb-1 font-medium">
                    Quiz Instructions:
                </p>
                {/* The Canvas-style WYSIWYG editor; it gives back HTML, which is what we store. */}
                <RichTextEditor
                    id="wd-quiz-description-input"
                    labelledBy="wd-quiz-description-label"
                    value={draft.description}
                    onChange={(html) => set("description", html)}
                />
            </div>

            {/* The settings, as label (left) / control (right) rows. */}
            <div className="grid grid-cols-[10rem_1fr] items-start gap-x-4 gap-y-4">
                {/* T30: Quiz Type, Assignment Group */}
                <label htmlFor="wd-quiz-type" className={label}>
                    Quiz Type
                </label>
                <select
                    id="wd-quiz-type"
                    className={`${input} max-w-xs`}
                    value={draft.quizType}
                    onChange={(e) => set("quizType", e.target.value as QuizType)}
                >
                    {/* Object.entries turns { GRADED_QUIZ: "Graded Quiz", ... } into [code, words] pairs. */}
                    {Object.entries(QUIZ_TYPE_LABELS).map(([code, words]) => (
                        <option key={code} value={code}>
                            {words}
                        </option>
                    ))}
                </select>

                <label htmlFor="wd-quiz-group" className={label}>
                    Assignment Group
                </label>
                <select
                    id="wd-quiz-group"
                    className={`${input} max-w-xs`}
                    value={draft.assignmentGroup}
                    onChange={(e) => set("assignmentGroup", e.target.value as AssignmentGroup)}
                >
                    {Object.entries(ASSIGNMENT_GROUP_LABELS).map(([code, words]) => (
                        <option key={code} value={code}>
                            {words}
                        </option>
                    ))}
                </select>

                {/* T30-T32: the Options checkboxes */}
                <span className={label}>Options</span>
                <div className="space-y-3">
                    <label className={check}>
                        <input
                            id="wd-quiz-shuffle"
                            type="checkbox"
                            checked={draft.shuffleAnswers}
                            onChange={(e) => set("shuffleAnswers", e.target.checked)}
                        />
                        Shuffle Answers
                    </label>

                    <div className="flex flex-wrap items-center gap-3">
                        <label className={check}>
                            <input
                                id="wd-quiz-time-limit-on"
                                type="checkbox"
                                checked={timeLimitOn}
                                onChange={(e) => {
                                    if (e.target.checked) {
                                        set("timeLimit", lastMinutes);
                                    } else {
                                        if (draft.timeLimit > 0) setLastMinutes(draft.timeLimit);
                                        set("timeLimit", 0); // 0 = no time limit
                                    }
                                }}
                            />
                            Time Limit
                        </label>
                        {timeLimitOn && (
                            <label className={check}>
                                <input
                                    id="wd-quiz-time-limit"
                                    type="number"
                                    min={1}
                                    step={1}
                                    className={`${input} w-20`}
                                    value={numberValue(draft.timeLimit)}
                                    onChange={(e) => set("timeLimit", e.target.valueAsNumber)}
                                />
                                Minutes
                            </label>
                        )}
                    </div>

                    {/* T31: Multiple Attempts (+ how many) */}
                    <div className="flex flex-wrap items-center gap-3">
                        <label className={check}>
                            <input
                                id="wd-quiz-multiple-attempts"
                                type="checkbox"
                                checked={draft.multipleAttempts}
                                onChange={(e) => {
                                    set("multipleAttempts", e.target.checked);
                                    // "Multiple" attempts with a limit of 1 would mean one attempt, so
                                    // start at 2 when it's turned on.
                                    if (e.target.checked && !(draft.howManyAttempts > 1)) set("howManyAttempts", 2);
                                }}
                            />
                            Allow Multiple Attempts
                        </label>
                        {draft.multipleAttempts && (
                            <label className={check}>
                                How many attempts
                                <input
                                    id="wd-quiz-how-many-attempts"
                                    type="number"
                                    min={1}
                                    step={1}
                                    className={`${input} w-20`}
                                    value={numberValue(draft.howManyAttempts)}
                                    onChange={(e) => set("howManyAttempts", e.target.valueAsNumber)}
                                />
                            </label>
                        )}
                    </div>

                    {/* T32 */}
                    <label className={check}>
                        <input
                            id="wd-quiz-one-at-a-time"
                            type="checkbox"
                            checked={draft.oneQuestionAtATime}
                            onChange={(e) => set("oneQuestionAtATime", e.target.checked)}
                        />
                        One Question at a Time
                    </label>
                    <label className={check}>
                        <input
                            id="wd-quiz-webcam"
                            type="checkbox"
                            checked={draft.webcamRequired}
                            onChange={(e) => set("webcamRequired", e.target.checked)}
                        />
                        Webcam Required
                    </label>
                    <label className={check}>
                        <input
                            id="wd-quiz-lock"
                            type="checkbox"
                            checked={draft.lockQuestionsAfterAnswering}
                            onChange={(e) => set("lockQuestionsAfterAnswering", e.target.checked)}
                        />
                        Lock Questions After Answering
                    </label>
                </div>

                {/* T31: Show Correct Answers, Access Code */}
                <label htmlFor="wd-quiz-show-answers" className={label}>
                    Show Correct Answers
                </label>
                <select
                    id="wd-quiz-show-answers"
                    className={`${input} max-w-xs`}
                    value={draft.showCorrectAnswers}
                    onChange={(e) => set("showCorrectAnswers", e.target.value as ShowCorrectAnswers)}
                >
                    {Object.entries(SHOW_CORRECT_ANSWERS_LABELS).map(([code, words]) => (
                        <option key={code} value={code}>
                            {words}
                        </option>
                    ))}
                </select>

                <label htmlFor="wd-quiz-access-code" className={label}>
                    Access Code
                </label>
                <input
                    id="wd-quiz-access-code"
                    className={`${input} max-w-xs`}
                    placeholder="None"
                    value={draft.accessCode ?? ""}
                    onChange={(e) => set("accessCode", e.target.value)}
                />

                {/* T33: the dates. datetime-local works in local time; the helpers convert to/from the
                    UTC text the server stores. Emptying a box clears that date (null). */}
                <span className={label}>Assign</span>
                <div className="max-w-md space-y-3 rounded border border-neutral-300 p-4">
                    <div>
                        <label htmlFor="wd-quiz-due" className="mb-1 block font-medium">
                            Due
                        </label>
                        <input
                            id="wd-quiz-due"
                            type="datetime-local"
                            className={`${input} w-full`}
                            value={toLocalInput(draft.dueDate)}
                            onChange={(e) => set("dueDate", fromLocalInput(e.target.value))}
                        />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <div className="flex-1">
                            <label htmlFor="wd-quiz-available" className="mb-1 block font-medium">
                                Available from
                            </label>
                            <input
                                id="wd-quiz-available"
                                type="datetime-local"
                                className={`${input} w-full`}
                                value={toLocalInput(draft.availableDate)}
                                onChange={(e) => set("availableDate", fromLocalInput(e.target.value))}
                            />
                        </div>
                        <div className="flex-1">
                            <label htmlFor="wd-quiz-until" className="mb-1 block font-medium">
                                Until
                            </label>
                            <input
                                id="wd-quiz-until"
                                type="datetime-local"
                                className={`${input} w-full`}
                                value={toLocalInput(draft.untilDate)}
                                onChange={(e) => set("untilDate", fromLocalInput(e.target.value))}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
