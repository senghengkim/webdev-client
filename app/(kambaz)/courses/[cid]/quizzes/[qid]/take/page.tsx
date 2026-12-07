"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuizzesStore, type AttemptResult, type Quiz, type SubmittedAnswers } from "../../../../../store/quizzesStore";
import useRole from "../../../../../account/useRole";
import * as client from "../../client";
import { getAvailability } from "../../quizDates";
import QuizTaker from "../QuizTaker";

// Take Quiz: /courses/:cid/quizzes/:qid/take (T46), students only.
// Before showing any question it checks what the Quiz Details page checks (open? attempts left?) and asks
// for the access code if there is one. Then the student answers in the shared QuizTaker and Submit sends
// ONLY the answers to the server, which checks every rule again, grades and saves the attempt (T14).
// After that we go to the Results page.
export default function TakeQuiz() {
    const params = useParams();
    const cid = typeof params.cid === "string" ? params.cid : "";
    const qid = typeof params.qid === "string" ? params.qid : "";
    const router = useRouter();
    const { currentUser, isFaculty } = useRole();
    const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
    const [quiz, setQuiz] = useState<Quiz>();
    const [attempts, setAttempts] = useState<AttemptResult>();
    const [loadError, setLoadError] = useState("");
    const [now, setNow] = useState(() => Date.now());
    // Access code: what the student typed, whether the server said it's right, and any error.
    const [code, setCode] = useState("");
    const [unlocked, setUnlocked] = useState(false);
    const [codeError, setCodeError] = useState("");
    const [checking, setChecking] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const detailsLink = `/courses/${cid}/quizzes/${qid}`;
    const resultsLink = `${detailsLink}/results`;

    // Faculty don't take quizzes (their attempts wouldn't count): send them to Preview instead.
    useEffect(() => {
        if (currentUser && isFaculty) router.replace(`${detailsLink}/preview`);
    }, [currentUser, isFaculty, router, detailsLink]);

    useEffect(() => {
        if (!currentUser || isFaculty) return;
        let ignore = false;
        const load = async () => {
            try {
                // The student's copy of the quiz (no answers, no access code) and their attempts so far.
                const [found, latest] = await Promise.all([client.findQuizById(qid), client.findLatestAttempt(qid)]);
                if (ignore) return;
                setQuiz(found);
                setAttempts(latest);
                setNow(Date.now());
                upsertQuiz(found); // breadcrumb title
            } catch (e) {
                if (!ignore) setLoadError(client.errorMessage(e));
            }
        };
        load();
        return () => {
            ignore = true;
        };
    }, [qid, currentUser, isFaculty, upsertQuiz]);

    // While the quiz is open and not submitted, warn before closing the tab or reloading (the answers
    // live only in this page until Submit).
    const canTake =
        !!quiz && !!attempts && getAvailability(quiz, now).status === "OPEN" && attempts.attemptsUsed < attempts.attemptsAllowed;
    const taking = canTake && (unlocked || !quiz?.hasAccessCode) && !submitting;
    useEffect(() => {
        if (!taking) return;
        const warn = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [taking]);

    const back = (
        <Link href={detailsLink} className="mt-4 inline-block text-red-600">
            ← Back to Quiz Details
        </Link>
    );
    // A message instead of the quiz (closed, no attempts left, ...), with the way out.
    const blocked = (message: string, extra?: React.ReactNode) => (
        <div id="wd-take-quiz-blocked" className="space-y-3">
            <h2 className="m-0 text-2xl font-semibold">{quiz?.title}</h2>
            <p className="m-0 rounded border border-neutral-300 bg-neutral-50 px-4 py-3">{message}</p>
            {extra}
            <div>{back}</div>
        </div>
    );

    if (loadError) return blocked(loadError);
    if (!quiz || !attempts || !currentUser || isFaculty) return <p className="text-neutral-500">Loading quiz…</p>;

    // The same rules the Quiz Details page uses for its Start Quiz button (someone may type the address).
    const availability = getAvailability(quiz, now);
    if (availability.status === "NOT_YET") return blocked(`This quiz is ${availability.label.toLowerCase()}.`);
    if (availability.status === "CLOSED") return blocked("This quiz is closed.");
    if (attempts.attemptsUsed >= attempts.attemptsAllowed) {
        return blocked(
            `You have used all ${attempts.attemptsAllowed} of your attempts for this quiz.`,
            <Link id="wd-take-quiz-view-results" href={resultsLink} className="text-red-600">
                View your last attempt
            </Link>,
        );
    }

    // Access code first, if the quiz has one. A <form>, so Enter submits it.
    if (quiz.hasAccessCode && !unlocked) {
        const check = async (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            setChecking(true);
            setCodeError("");
            try {
                await client.checkAccessCode(qid, code);
                setUnlocked(true);
            } catch (err) {
                setCodeError(client.errorMessage(err)); // "Wrong access code."
            }
            setChecking(false);
        };
        return (
            <form id="wd-quiz-access-code-form" onSubmit={check} className="max-w-md space-y-3">
                <h2 className="m-0 text-2xl font-semibold">{quiz.title}</h2>
                <p className="m-0">This quiz requires an access code. Your instructor will give it to you.</p>
                <label className="block">
                    <span className="mb-1 block font-medium">Access code</span>
                    <input
                        id="wd-quiz-access-code-entry"
                        className="w-full rounded border border-neutral-300 px-3 py-2"
                        value={code}
                        autoFocus
                        onChange={(e) => setCode(e.target.value)}
                    />
                </label>
                {codeError && <p className="m-0 text-red-600">{codeError}</p>}
                <button
                    type="submit"
                    disabled={checking || !code}
                    className="rounded border-0 bg-red-600 px-4 py-2 font-medium text-white disabled:opacity-50"
                >
                    {checking ? "Checking…" : "Start Quiz"}
                </button>
                <div>{back}</div>
            </form>
        );
    }

    // Submit (also called by the timer when time runs out).
    const submit = async (answers: SubmittedAnswers) => {
        setSubmitting(true);
        setSubmitError("");
        try {
            await client.submitAttempt(qid, answers, quiz.hasAccessCode ? code : undefined);
            router.push(resultsLink);
        } catch (e) {
            // e.g. "This quiz is closed." if Until passed while answering, or "No attempts left".
            setSubmitError(client.errorMessage(e));
            setSubmitting(false);
        }
    };

    return (
        <div id="wd-take-quiz" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="m-0 text-2xl font-semibold">{quiz.title}</h2>
                <span className="text-sm text-neutral-600">
                    Attempt {attempts.attemptsUsed + 1} of {attempts.attemptsAllowed}
                </span>
            </div>
            {quiz.webcamRequired && (
                <p className="m-0 rounded border border-amber-300 bg-amber-50 px-4 py-2 text-amber-900">
                    This quiz requires a webcam.
                </p>
            )}
            {submitError && (
                <p id="wd-take-quiz-error" className="m-0 rounded border border-red-300 bg-red-50 px-4 py-2 text-red-700">
                    Couldn&apos;t submit: {submitError}
                </p>
            )}
            <QuizTaker quiz={quiz} onSubmit={submit} submitting={submitting} />
        </div>
    );
}
