"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuizzesStore, type AttemptResult, type Quiz } from "../../../../store/quizzesStore";
import useRole from "../../../../account/useRole";
import * as client from "../client";
import FacultyQuizDetails from "./FacultyQuizDetails";
import StudentQuizDetails from "./StudentQuizDetails";

// Quiz Details: /courses/:cid/quizzes/:qid. Loads the quiz from the server (so a direct link or a
// page reload works too), then shows the faculty version (settings summary, Preview, Edit) or the
// student version (description, attempts, Start Quiz).
export default function QuizDetails() {
    const params = useParams();
    const cid = typeof params.cid === "string" ? params.cid : "";
    const qid = typeof params.qid === "string" ? params.qid : "";
    const { currentUser, isFaculty } = useRole();
    const [quiz, setQuiz] = useState<Quiz>();
    const [attempts, setAttempts] = useState<AttemptResult>(); // students only
    const [error, setError] = useState("");
    const [now, setNow] = useState(() => Date.now()); // "is it open?" is worked out against this
    const addQuiz = useQuizzesStore((state) => state.addQuiz);
    const updateQuiz = useQuizzesStore((state) => state.updateQuiz);

    useEffect(() => {
        let ignore = false;
        const load = async () => {
            try {
                // Faculty get the full quiz; students get it without answers. Students also need their
                // attempts (used / allowed / latest score); both requests go out together.
                const [found, latest] = await Promise.all([
                    client.findQuizById(qid),
                    isFaculty ? Promise.resolve(undefined) : client.findLatestAttempt(qid),
                ]);
                if (ignore) return;
                setQuiz(found);
                setAttempts(latest);
                setError("");
            } catch (e) {
                if (!ignore) setError(client.errorMessage(e)); // e.g. "Quiz ... not found"
            }
            if (!ignore) setNow(Date.now());
        };
        load();
        return () => {
            ignore = true;
        };
    }, [qid, currentUser?._id, isFaculty]);

    // Keep the quizzes store up to date with what we loaded, so the breadcrumb can show this quiz's
    // title (and the list is current when we go back).
    useEffect(() => {
        if (!quiz) return;
        const existing = useQuizzesStore.getState().quizzes.find((q) => q._id === quiz._id);
        if (!existing) addQuiz(quiz);
        else if (existing.title !== quiz.title || existing.published !== quiz.published) updateQuiz({ ...existing, ...quiz });
    }, [quiz, addQuiz, updateQuiz]);

    const back = (
        <Link href={`/courses/${cid}/quizzes`} className="mt-6 inline-block text-red-600">
            ← Back to Quizzes
        </Link>
    );

    if (error) {
        return (
            <div id="wd-quiz-details">
                <p className="text-red-600">{error}</p>
                {back}
            </div>
        );
    }
    // Wait for both the quiz and the signed-in user (which decides faculty vs student view).
    if (!quiz || !currentUser || (!isFaculty && !attempts)) {
        return <p className="text-neutral-500">Loading quiz…</p>;
    }
    return (
        <>
            {isFaculty ? (
                <FacultyQuizDetails cid={cid} quiz={quiz} />
            ) : (
                <StudentQuizDetails cid={cid} quiz={quiz} attempts={attempts!} now={now} />
            )}
            {back}
        </>
    );
}
