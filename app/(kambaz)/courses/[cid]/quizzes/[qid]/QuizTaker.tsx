"use client";

import { useEffect, useRef, useState } from "react";
import { FaCheck, FaCircle, FaRegCircle, FaTimes } from "react-icons/fa";
import RichTextView from "../../../../components/RichTextView";
import type { AnswerKey, Choice, GradedAnswer, Quiz, SubmittedAnswers } from "../../../../store/quizzesStore";
import confirmAfterPaint from "../confirmAfterPaint";
import { formatQuizDate } from "../quizDates";
import QuestionView from "./QuestionView";

// What a graded quiz looks like to QuizTaker: one GradedAnswer per question, and the answer key when
// the right answers may be shown (always for faculty in Preview).
export type QuizResults = { graded: GradedAnswer[]; answerKey: AnswerKey | null };

// A copy of the choices in random order (Fisher-Yates shuffle).
function shuffled(choices: Choice[]): Choice[] {
    const copy = [...choices];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

// An empty text box counts as "not answered", same as never touching the question.
const isAnswered = (answer: string | boolean | undefined) => answer !== undefined && answer !== "";

// T42: the quiz-taking screen, shared by faculty Preview (T43) and the student Take Quiz page (T46).
// It follows the quiz's settings:
//  - Shuffle Answers: multiple-choice choices in random order (picked once, when the quiz opens).
//  - One Question at a Time: one question with Previous / Next, plus a list to jump around.
//  - Lock Questions After Answering: no going back to earlier questions (with one at a time).
//  - Time Limit: a countdown; at 0 the quiz submits itself.
// Without `onSubmit`, or with `results`, it's read-only and shows every question marked ✓ / ✗ (T44, T48).
export default function QuizTaker({
    quiz,
    onSubmit,
    submitting = false,
    results,
    initialAnswers,
}: {
    quiz: Quiz;
    onSubmit?: (answers: SubmittedAnswers, timedOut: boolean) => void;
    submitting?: boolean;
    results?: QuizResults;
    initialAnswers?: SubmittedAnswers;
}) {
    const questions = quiz.questions ?? [];
    const readOnly = !onSubmit || !!results;
    // questionId -> the answer: a choice id, true/false, or the typed text.
    const [answers, setAnswers] = useState<SubmittedAnswers>(() => initialAnswers ?? {});
    // The shuffled choice order is decided ONCE (a useState initializer runs only on the first render);
    // shuffling on every render would make the answers jump around while you click.
    const [choiceOrder] = useState<Record<string, Choice[]>>(() =>
        quiz.shuffleAnswers && !readOnly
            ? Object.fromEntries(questions.map((question) => [question._id, shuffled(question.choices ?? [])]))
            : {},
    );
    const [startedAt] = useState(() => Date.now());
    const [now, setNow] = useState(() => Date.now());
    const [current, setCurrent] = useState(0); // the question shown in one-at-a-time mode

    const oneAtATime = quiz.oneQuestionAtATime && !readOnly; // results always show every question
    const locked = oneAtATime && quiz.lockQuestionsAfterAnswering;
    const endsAt = quiz.timeLimit > 0 && !readOnly ? startedAt + quiz.timeLimit * 60_000 : null;
    const unanswered = questions.filter((question) => !isAnswered(answers[question._id])).length;
    const gradedById = Object.fromEntries((results?.graded ?? []).map((graded) => [graded.question, graded]));

    // Submit Quiz. `timedOut` = the timer ran out, so no "are you sure?" question.
    // `confirmed` = the student already said "Submit anyway".
    const submit = async (timedOut = false, confirmed = false) => {
        if (!onSubmit || readOnly || submitting) return;
        if (!timedOut && !confirmed && unanswered > 0) {
            if (askingRef.current) return; // a double-click: the question is already on its way
            askingRef.current = true;
            const words = unanswered === 1 ? "1 question is" : `${unanswered} questions are`;
            // Asked after the click has painted, so the click itself stays fast (see confirmAfterPaint).
            const ok = await confirmAfterPaint(`${words} not answered. Submit anyway?`);
            askingRef.current = false;
            // Run again through the ref, with the newest state: if the timer ran out and submitted
            // while we were asking, `submitting` (or `readOnly` in Preview) now stops a second submit.
            if (ok) submitRef.current(false, true);
            return;
        }
        // Drop empty text boxes, so they're sent as "not answered".
        onSubmit(Object.fromEntries(Object.entries(answers).filter(([, answer]) => isAnswered(answer))), timedOut);
    };

    // The timer below calls the newest `submit` (with the newest answers) through this ref. A ref is a
    // box that keeps its value between renders without causing one; it's refreshed after every render.
    const submitRef = useRef(submit);
    const askingRef = useRef(false); // true while the "Submit anyway?" question is open
    useEffect(() => {
        submitRef.current = submit;
    });

    // Time Limit: tick once a second; when time is up, submit automatically.
    useEffect(() => {
        if (endsAt === null) return;
        const timer = setInterval(() => {
            setNow(Date.now());
            if (Date.now() >= endsAt) {
                clearInterval(timer);
                submitRef.current(true);
            }
        }, 1000);
        return () => clearInterval(timer); // stop ticking when the page closes or results arrive
    }, [endsAt]);

    const secondsLeft = endsAt === null ? 0 : Math.max(0, Math.ceil((endsAt - now) / 1000));
    const clock = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

    const visible = oneAtATime ? questions.slice(current, current + 1) : questions;
    const numberOf = (id: string) => questions.findIndex((question) => question._id === id) + 1;

    if (questions.length === 0) {
        return <p className="rounded border border-dashed border-neutral-300 p-6 text-center text-neutral-500">This quiz has no questions yet.</p>;
    }

    return (
        <div className="wd-quiz-taker grid gap-6 lg:grid-cols-[1fr_14rem]">
            <div className="min-w-0 space-y-4">
                {!readOnly && (
                    <>
                        <p className="m-0 text-sm text-neutral-600">Started: {formatQuizDate(new Date(startedAt).toISOString())}</p>
                        {quiz.description && (
                            <div className="rounded border border-neutral-300 p-4">
                                <h3 className="mt-0 mb-2 text-lg font-semibold">Quiz Instructions</h3>
                                <RichTextView html={quiz.description} />
                            </div>
                        )}
                    </>
                )}

                {visible.map((question) => (
                    <QuestionView
                        key={question._id}
                        question={question}
                        number={numberOf(question._id)}
                        answer={answers[question._id]}
                        choices={choiceOrder[question._id]}
                        onAnswer={readOnly ? undefined : (answer) => setAnswers((all) => ({ ...all, [question._id]: answer }))}
                        graded={gradedById[question._id]}
                        correct={results?.answerKey?.[question._id]}
                    />
                ))}

                {oneAtATime && (
                    <div className="flex justify-between">
                        {/* With "lock questions", Previous doesn't exist: earlier questions are closed. */}
                        {!locked && current > 0 ? (
                            <button type="button" id="wd-quiz-previous" className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5" onClick={() => setCurrent(current - 1)}>
                                ◀ Previous
                            </button>
                        ) : (
                            <span />
                        )}
                        {current < questions.length - 1 && (
                            <button type="button" id="wd-quiz-next" className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5" onClick={() => setCurrent(current + 1)}>
                                Next ▶
                            </button>
                        )}
                    </div>
                )}

                {!readOnly && (
                    <div className="flex items-center justify-end gap-3 border-t border-neutral-300 pt-4">
                        {unanswered > 0 && (
                            <span className="text-sm text-neutral-500">
                                {unanswered} of {questions.length} not answered
                            </span>
                        )}
                        <button
                            type="button"
                            id="wd-quiz-submit"
                            disabled={submitting}
                            className="rounded border-0 bg-red-600 px-4 py-2 font-medium text-white disabled:opacity-50"
                            onClick={() => submit()}
                        >
                            {submitting ? "Submitting…" : "Submit Quiz"}
                        </button>
                    </div>
                )}
            </div>

            {/* Side panel: timer and the list of questions (answered ● / not ○, or ✓ / ✗ in results). */}
            <aside className="space-y-4 self-start lg:sticky lg:top-4">
                {endsAt !== null && (
                    <div id="wd-quiz-timer" className={`rounded border px-3 py-2 ${secondsLeft < 60 ? "border-red-600 text-red-700" : "border-neutral-300"}`}>
                        <div className="text-sm text-neutral-600">Time Remaining</div>
                        <div className="text-xl font-semibold tabular-nums">{clock}</div>
                    </div>
                )}
                <nav aria-label="Questions" className="rounded border border-neutral-300">
                    <div className="border-b border-neutral-300 bg-neutral-100 px-3 py-2 font-semibold">Questions</div>
                    <ul className="m-0 list-none p-1">
                        {questions.map((question, index) => {
                            const graded = gradedById[question._id];
                            const icon = graded ? (
                                graded.correct ? <FaCheck className="text-green-700" aria-label="Correct" /> : <FaTimes className="text-red-700" aria-label="Incorrect" />
                            ) : isAnswered(answers[question._id]) ? (
                                <FaCircle className="text-xs text-red-600" aria-label="Answered" />
                            ) : (
                                <FaRegCircle className="text-xs text-neutral-400" aria-label="Not answered" />
                            );
                            const label = (
                                <>
                                    <span className="flex w-4 justify-center">{icon}</span> Question {index + 1}
                                </>
                            );
                            const item = "flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm";
                            return (
                                <li key={question._id}>
                                    {oneAtATime ? (
                                        <button
                                            type="button"
                                            disabled={locked && index < current}
                                            className={`${item} border-0 ${index === current ? "bg-neutral-200 font-semibold" : "bg-transparent hover:bg-neutral-100"} disabled:cursor-not-allowed disabled:opacity-40`}
                                            onClick={() => setCurrent(index)}
                                        >
                                            {label}
                                        </button>
                                    ) : (
                                        <a href={`#question-${question._id}`} className={`${item} text-neutral-800 no-underline hover:bg-neutral-100`}>
                                            {label}
                                        </a>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </aside>
        </div>
    );
}
