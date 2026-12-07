"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuizzesStore, type AttemptResult, type Quiz, type SubmittedAnswers } from "../../../../../store/quizzesStore";
import useRole from "../../../../../account/useRole";
import * as client from "../../client";
import { formatQuizDate, getAvailability } from "../../quizDates";
import QuizTaker from "../QuizTaker";

// Quiz Results: /courses/:cid/quizzes/:qid/results (T47-T49), for students.
// Shows the student's LATEST attempt only: when they submitted, the score, which attempt it was, and
// every question with what they answered, marked ✓ (green) or ✗ (red). The right answers appear only
// when the quiz's "Show Correct Answers" setting allows (the server decides and sends the key or null).
// Everything is read-only, and the server has no route to change a submitted attempt (T49).
export default function QuizResults() {
    const params = useParams();
    const cid = typeof params.cid === "string" ? params.cid : "";
    const qid = typeof params.qid === "string" ? params.qid : "";
    const router = useRouter();
    const { currentUser, isFaculty } = useRole();
    const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
    const [quiz, setQuiz] = useState<Quiz>();
    const [latest, setLatest] = useState<AttemptResult>();
    const [error, setError] = useState("");
    const [now, setNow] = useState(() => Date.now());

    const detailsLink = `/courses/${cid}/quizzes/${qid}`;

    // Faculty have no attempts of their own (they use Preview).
    useEffect(() => {
        if (currentUser && isFaculty) router.replace(detailsLink);
    }, [currentUser, isFaculty, router, detailsLink]);

    useEffect(() => {
        if (!currentUser || isFaculty) return;
        let ignore = false;
        const load = async () => {
            try {
                // The server finds the attempt by the SIGNED-IN user (from the session), never by an id
                // in the address, so nobody can open someone else's results (T50).
                const [found, result] = await Promise.all([client.findQuizById(qid), client.findLatestAttempt(qid)]);
                if (ignore) return;
                setQuiz(found);
                setLatest(result);
                setNow(Date.now());
                upsertQuiz(found);
            } catch (e) {
                if (!ignore) setError(client.errorMessage(e));
            }
        };
        load();
        return () => {
            ignore = true;
        };
    }, [qid, currentUser, isFaculty, upsertQuiz]);

    const back = (
        <Link href={detailsLink} className="inline-block text-red-600">
            ← Back to Quiz Details
        </Link>
    );

    if (error) {
        return (
            <div>
                <p className="text-red-600">{error}</p>
                {back}
            </div>
        );
    }
    if (!quiz || !latest || !currentUser || isFaculty) return <p className="text-neutral-500">Loading results…</p>;

    const { attempt, attemptsUsed, attemptsAllowed, answerKey } = latest;
    const canRetake = attemptsUsed < attemptsAllowed && getAvailability(quiz, now).status === "OPEN";
    const takeLink = (
        <Link
            id="wd-quiz-retake"
            href={`${detailsLink}/take`}
            className="inline-block rounded bg-red-600 px-4 py-2 font-medium text-white no-underline"
        >
            {attempt ? "Take the Quiz Again" : "Start Quiz"}
        </Link>
    );

    if (!attempt) {
        return (
            <div id="wd-quiz-results" className="space-y-3">
                <h2 className="m-0 text-2xl font-semibold">{quiz.title}</h2>
                <p className="m-0">You haven&apos;t taken this quiz yet.</p>
                {canRetake && takeLink}
                <div>{back}</div>
            </div>
        );
    }

    // What they answered, per question id, in the shape QuizTaker shows: a choice id, true/false or text.
    const answers: SubmittedAnswers = {};
    for (const graded of attempt.answers ?? []) {
        const given = graded.choice ?? graded.value ?? graded.text;
        if (given !== undefined) answers[graded.question] = given;
    }

    // Why the right answers aren't shown (when the server didn't send the key).
    const hiddenReason =
        quiz.showCorrectAnswers === "AFTER_LAST_ATTEMPT"
            ? "Correct answers will be shown after your last attempt."
            : quiz.showCorrectAnswers === "AFTER_DUE_DATE"
              ? `Correct answers will be shown after the due date${quiz.dueDate ? ` (${formatQuizDate(quiz.dueDate)})` : ""}.`
              : "Your instructor chose not to show the correct answers for this quiz.";

    return (
        <div id="wd-quiz-results" className="space-y-4">
            <h2 className="m-0 text-2xl font-semibold">{quiz.title}</h2>

            <div className="space-y-1 rounded border border-neutral-300 bg-neutral-50 p-4">
                <p className="m-0 text-lg">
                    Score for this attempt:{" "}
                    <span id="wd-quiz-results-score" className="font-semibold">
                        {attempt.score} out of {attempt.maxScore}
                    </span>
                </p>
                <p className="m-0 text-sm text-neutral-600">
                    Submitted {formatQuizDate(attempt.submittedAt)} · Attempt {attempt.attemptNumber} of {attemptsAllowed}
                    {attemptsUsed > 1 && " · Only your latest attempt is shown"}
                </p>
                {!answerKey && <p className="m-0 text-sm text-neutral-600">{hiddenReason}</p>}
                {canRetake ? (
                    <div className="pt-2">{takeLink}</div>
                ) : (
                    attemptsUsed >= attemptsAllowed && <p className="m-0 pt-1 text-sm text-neutral-600">No attempts left.</p>
                )}
            </div>

            {/* No onSubmit = read-only: inputs locked, each question marked ✓ / ✗. */}
            <QuizTaker quiz={quiz} results={{ graded: attempt.answers ?? [], answerKey }} initialAnswers={answers} />

            {back}
        </div>
    );
}
