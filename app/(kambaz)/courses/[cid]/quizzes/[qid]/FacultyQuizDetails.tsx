"use client";

import Link from "next/link";
import { FaPencilAlt } from "react-icons/fa";
import type { Quiz } from "../../../../store/quizzesStore";
import { formatQuizDate } from "../quizDates";
import {
    ASSIGNMENT_GROUP_LABELS,
    QUIZ_TYPE_LABELS,
    SHOW_CORRECT_ANSWERS_LABELS,
    quizPoints,
    timeLimitLabel,
    yesNo,
} from "../quizLabels";

// What faculty see on Quiz Details (T24-T26): Preview and Edit buttons, then a summary of every
// setting, then the dates. Nothing here can be changed; Edit opens the editor for that.
export default function FacultyQuizDetails({ cid, quiz }: { cid: string; quiz: Quiz }) {
    // [label, value] pairs, in the order the project spec lists them.
    const settings: [string, string][] = [
        ["Quiz Type", QUIZ_TYPE_LABELS[quiz.quizType] ?? quiz.quizType],
        ["Points", String(quizPoints(quiz))], // T25: sum of the questions' points
        ["Assignment Group", ASSIGNMENT_GROUP_LABELS[quiz.assignmentGroup] ?? quiz.assignmentGroup],
        ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
        ["Time Limit", timeLimitLabel(quiz.timeLimit)],
        ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
        // Only meaningful with multiple attempts on; otherwise a student gets exactly one.
        ["How Many Attempts", quiz.multipleAttempts ? String(quiz.howManyAttempts) : "1"],
        ["Show Correct Answers", SHOW_CORRECT_ANSWERS_LABELS[quiz.showCorrectAnswers] ?? quiz.showCorrectAnswers],
        ["Access Code", quiz.accessCode ? quiz.accessCode : "None"],
        ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
        ["Webcam Required", yesNo(quiz.webcamRequired)],
        ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
    ];

    const buttonClass =
        "inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-900 no-underline hover:bg-neutral-200";

    return (
        <div id="wd-quiz-details">
            {/* T26: Preview -> the preview page, Edit -> the editor (Details tab). Links, because they
                only change the page; nothing is saved. */}
            <div className="mb-4 flex justify-center gap-2 border-b border-neutral-300 pb-4">
                <Link id="wd-quiz-preview" href={`/courses/${cid}/quizzes/${quiz._id}/preview`} className={buttonClass}>
                    Preview
                </Link>
                <Link id="wd-quiz-edit" href={`/courses/${cid}/quizzes/${quiz._id}/edit`} className={buttonClass}>
                    <FaPencilAlt /> Edit
                </Link>
            </div>

            <h2 id="wd-quiz-title" className="mb-1 text-2xl font-semibold">
                {quiz.title}
            </h2>
            <p className={`mb-4 text-sm ${quiz.published ? "text-green-700" : "text-neutral-500"}`}>
                {quiz.published ? "Published" : "Not published"}
            </p>

            {/* Two columns: setting name on the right-aligned left side, value on the right. */}
            <table id="wd-quiz-settings" className="mb-6">
                <tbody>
                    {settings.map(([label, value]) => (
                        <tr key={label}>
                            <th scope="row" className="py-1 pr-4 text-right align-top font-semibold whitespace-nowrap">
                                {label}
                            </th>
                            <td className="py-1">{value}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <table id="wd-quiz-dates" className="w-full max-w-2xl border-collapse text-sm">
                <thead>
                    <tr className="border-b border-neutral-300 text-left">
                        <th className="py-2 pr-4 font-semibold">Due</th>
                        <th className="py-2 pr-4 font-semibold">For</th>
                        <th className="py-2 pr-4 font-semibold">Available from</th>
                        <th className="py-2 font-semibold">Until</th>
                    </tr>
                </thead>
                <tbody>
                    <tr className="border-b border-neutral-300">
                        <td className="py-2 pr-4">{formatQuizDate(quiz.dueDate) || "-"}</td>
                        <td className="py-2 pr-4">Everyone</td>
                        <td className="py-2 pr-4">{formatQuizDate(quiz.availableDate) || "-"}</td>
                        <td className="py-2">{formatQuizDate(quiz.untilDate) || "-"}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    );
}
