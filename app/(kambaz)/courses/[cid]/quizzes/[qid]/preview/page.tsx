"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaExclamationTriangle, FaPencilAlt } from "react-icons/fa";
import { useQuizzesStore, type Quiz, type SubmittedAnswers } from "../../../../../store/quizzesStore";
import useRole from "../../../../../account/useRole";
import * as client from "../../client";
import { answerKey, gradeQuiz } from "../../grade";
import { formatQuizDate } from "../../quizDates";
import QuizTaker from "../QuizTaker";

type PreviewResult = {
    answers: SubmittedAnswers;
    graded: ReturnType<typeof gradeQuiz>;
    submittedAt: number;
    timedOut: boolean;
};

// Quiz Preview: /courses/:cid/quizzes/:qid/preview (T43-T45), faculty only.
// Faculty take the quiz exactly as a student would (same QuizTaker, same settings). When they submit,
// it's graded right here in the browser and shown with ✓ / ✗ and the score. NOTHING is saved: no
// attempt is created, and students never see it.
export default function QuizPreview() {
    const params = useParams();
    const cid = typeof params.cid === "string" ? params.cid : "";
    const qid = typeof params.qid === "string" ? params.qid : "";
    const router = useRouter();
    const { currentUser, isFaculty } = useRole();
    const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
    const [quiz, setQuiz] = useState<Quiz>();
    const [error, setError] = useState("");
    const [result, setResult] = useState<PreviewResult>(); // set after Submit
    const [round, setRound] = useState(0); // bumped by "Preview Again" to start a fresh QuizTaker

    // Students can't preview: send them to the quiz's details page.
    useEffect(() => {
        if (currentUser && !isFaculty) router.replace(`/courses/${cid}/quizzes/${qid}`);
    }, [currentUser, isFaculty, router, cid, qid]);

    useEffect(() => {
        let ignore = false;
        const load = async () => {
            try {
                const found = await client.findQuizById(qid); // faculty get the full quiz, answers included
                if (ignore) return;
                setQuiz(found);
                upsertQuiz(found); // so the breadcrumb shows the title
            } catch (e) {
                if (!ignore) setError(client.errorMessage(e));
            }
        };
        load();
        return () => {
            ignore = true;
        };
    }, [qid, upsertQuiz]);

    const editLink = `/courses/${cid}/quizzes/${qid}/edit?tab=questions`;
    // T45: the only way to change anything is to go to the editor. Preview itself has no edit controls.
    const editButton = (id: string) => (
        <Link id={id} href={editLink} className="flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-neutral-800 no-underline hover:bg-neutral-200">
            <FaPencilAlt /> Edit Quiz
        </Link>
    );

    if (error) return <p className="text-red-600">{error}</p>;
    if (!quiz || !currentUser || !isFaculty) return <p className="text-neutral-500">Loading quiz…</p>;

    // T44: grade in the browser when Preview is submitted.
    const onSubmit = (answers: SubmittedAnswers, timedOut: boolean) => {
        setResult({ answers, graded: gradeQuiz(quiz, answers), submittedAt: Date.now(), timedOut });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };
    const previewAgain = () => {
        setResult(undefined);
        setRound(round + 1); // a new `key` = a brand-new QuizTaker: answers cleared, timer restarted
    };

    const questions = quiz.questions ?? [];
    const wrong = result ? questions.filter((question, i) => !result.graded.answers[i]?.correct) : [];

    return (
        <div id="wd-quiz-preview" className="space-y-4">
            {/* Canvas shows a banner like this on every preview */}
            <div className="flex items-center gap-2 rounded border border-amber-300 bg-amber-50 px-4 py-2 text-amber-900">
                <FaExclamationTriangle aria-hidden />
                {quiz.published
                    ? "This is a preview of the published version of the quiz."
                    : "This is a preview of the quiz. Students can't see it until it's published."}{" "}
                Nothing you answer here is saved.
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0 text-2xl font-semibold">{quiz.title}</h2>
                {editButton("wd-quiz-preview-edit")}
            </div>

            {(quiz.accessCode || quiz.webcamRequired) && (
                <p className="m-0 text-sm text-neutral-600">
                    {quiz.accessCode && "Students will be asked for the access code first. "}
                    {quiz.webcamRequired && "This quiz is marked Webcam Required."}
                </p>
            )}

            {/* T44: the score and which questions were wrong */}
            {result && (
                <div id="wd-quiz-preview-result" className="space-y-2 rounded border border-neutral-300 bg-neutral-50 p-4">
                    {result.timedOut && <p className="m-0 font-semibold text-red-700">Time ran out, so the quiz was submitted automatically.</p>}
                    <p className="m-0 text-lg">
                        Score for this preview:{" "}
                        <span id="wd-quiz-preview-score" className="font-semibold">
                            {result.graded.score} out of {result.graded.maxScore}
                        </span>
                    </p>
                    <p className="m-0 text-sm text-neutral-600">
                        Submitted {formatQuizDate(new Date(result.submittedAt).toISOString())} ·{" "}
                        {questions.length - wrong.length} of {questions.length} questions correct
                    </p>
                    {wrong.length > 0 && (
                        <p className="m-0 text-sm">
                            <span className="text-red-700">Wrong: </span>
                            {wrong.map((question, i) => (
                                <span key={question._id}>
                                    {i > 0 && ", "}
                                    <a href={`#question-${question._id}`} className="text-red-700">
                                        Question {questions.indexOf(question) + 1}
                                    </a>
                                </span>
                            ))}
                        </p>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                        <button
                            type="button"
                            id="wd-quiz-preview-again"
                            className="rounded border-0 bg-red-600 px-3 py-1.5 font-medium text-white"
                            onClick={previewAgain}
                        >
                            Preview Again
                        </button>
                        {editButton("wd-quiz-preview-keep-editing")}
                    </div>
                </div>
            )}

            <QuizTaker
                key={round}
                quiz={quiz}
                onSubmit={onSubmit}
                results={result ? { graded: result.graded.answers, answerKey: answerKey(quiz) } : undefined}
                initialAnswers={result?.answers}
            />

            <Link href={`/courses/${cid}/quizzes/${qid}`} className="inline-block text-red-600">
                ← Back to Quiz Details
            </Link>
        </div>
    );
}
