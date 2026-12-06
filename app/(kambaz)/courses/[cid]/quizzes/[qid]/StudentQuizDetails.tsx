"use client";

import Link from "next/link";
import RichTextView from "../../../../components/RichTextView";
import type { AttemptResult, Quiz } from "../../../../store/quizzesStore";
import { formatQuizDate, getAvailability } from "../quizDates";
import { quizPoints, timeLimitLabel } from "../quizLabels";

// What students see on Quiz Details (T27): the quiz's description and key facts, their attempts so
// far, and a Start Quiz button. The button is disabled, with the reason shown, when the quiz isn't
// open yet, has closed, or all attempts are used. (The server refuses those submissions too, T14.)
export default function StudentQuizDetails({
    cid,
    quiz,
    attempts,
    now,
}: {
    cid: string;
    quiz: Quiz; // the student copy: no answers, no access code (the server removed them)
    attempts: AttemptResult; // { attempt (latest or null), attemptsUsed, attemptsAllowed }
    now: number;
}) {
    const availability = getAvailability(quiz, now);
    const { attempt, attemptsUsed, attemptsAllowed } = attempts;
    const attemptsLeft = Math.max(0, attemptsAllowed - attemptsUsed);

    // Why the student can't start right now, or "" if they can. Checked in the same order as the server.
    const blockedReason =
        availability.status === "NOT_YET"
            ? `This quiz is not available until ${formatQuizDate(quiz.availableDate)}.`
            : availability.status === "CLOSED"
              ? `This quiz closed on ${formatQuizDate(quiz.untilDate)}.`
              : attemptsLeft === 0
                ? `You have used all ${attemptsAllowed} of your attempts.`
                : "";

    const facts: [string, string][] = [
        ["Due", formatQuizDate(quiz.dueDate) || "No due date"],
        ["Points", String(quizPoints(quiz))],
        ["Questions", String(quiz.questions?.length ?? 0)],
        ["Time Limit", timeLimitLabel(quiz.timeLimit)],
        ["Allowed Attempts", String(attemptsAllowed)],
        ["Available", availability.label === "Available" ? "Now" : availability.label],
    ];

    return (
        <div id="wd-quiz-details-student">
            <h2 id="wd-quiz-title" className="mb-3 text-2xl font-semibold">
                {quiz.title}
            </h2>

            <dl className="mb-4 flex flex-wrap gap-x-8 gap-y-2 border-y border-neutral-300 py-3 text-sm">
                {facts.map(([label, value]) => (
                    <div key={label}>
                        <dt className="inline font-semibold">{label}</dt> <dd className="inline">{value}</dd>
                    </div>
                ))}
            </dl>

            {quiz.description && (
                <div className="mb-4">
                    <RichTextView html={quiz.description} id="wd-quiz-description" />
                </div>
            )}

            {quiz.hasAccessCode && (
                <p className="mb-2 text-sm text-neutral-700">
                    This quiz needs an access code. Your instructor will give it to you.
                </p>
            )}

            <p id="wd-quiz-attempts" className="mb-3 text-sm text-neutral-700">
                Attempts used: {attemptsUsed} of {attemptsAllowed}
            </p>

            {/* Start Quiz: a link styled as a button when allowed; a disabled button plus the reason
                when not (a link can't be disabled). */}
            <div className="mb-4">
                {blockedReason ? (
                    <>
                        <button
                            id="wd-start-quiz"
                            type="button"
                            disabled
                            className="cursor-not-allowed rounded border-0 bg-red-600 px-4 py-2 font-medium text-white opacity-50"
                        >
                            Start Quiz
                        </button>
                        <p id="wd-start-quiz-reason" className="mt-2 text-sm text-red-700">
                            {blockedReason}
                        </p>
                    </>
                ) : (
                    <Link
                        id="wd-start-quiz"
                        href={`/courses/${cid}/quizzes/${quiz._id}/take`}
                        className="inline-block rounded bg-red-600 px-4 py-2 font-medium text-white no-underline"
                    >
                        {attemptsUsed > 0 ? "Retake Quiz" : "Start Quiz"}
                    </Link>
                )}
            </div>

            {/* Their latest attempt, if they have one. */}
            {attempt && (
                <div id="wd-quiz-last-attempt" className="rounded border border-neutral-300 p-3 text-sm">
                    <p className="mb-1">
                        Last attempt (#{attempt.attemptNumber}) on {formatQuizDate(attempt.submittedAt)}:{" "}
                        <span className="font-semibold">
                            Score {attempt.score} / {attempt.maxScore}
                        </span>
                    </p>
                    <Link href={`/courses/${cid}/quizzes/${quiz._id}/results`} className="text-red-600">
                        View last attempt
                    </Link>
                </div>
            )}
        </div>
    );
}
