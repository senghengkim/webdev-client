"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { Quiz } from "../../../../store/quizzesStore";
import * as client from "../client";

// PLACEHOLDER until T24 (Quiz Details). It exists so "+ Quiz" (T18) and the title links in the
// Quiz List land on a real page. It loads the quiz from the server and shows its title and points.
export default function QuizDetails() {
    const params = useParams();
    const cid = typeof params.cid === "string" ? params.cid : "";
    const qid = typeof params.qid === "string" ? params.qid : "";
    const [quiz, setQuiz] = useState<Quiz>();
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;
        const load = async () => {
            try {
                const found = await client.findQuizById(qid);
                if (!ignore) setQuiz(found);
            } catch (e) {
                if (!ignore) setError(client.errorMessage(e)); // e.g. "Quiz ... not found"
            }
        };
        load();
        return () => {
            ignore = true;
        };
    }, [qid]);

    return (
        <div id="wd-quiz-details">
            {error ? (
                <p className="text-red-600">{error}</p>
            ) : !quiz ? (
                <p className="text-neutral-500">Loading quiz…</p>
            ) : (
                <>
                    <h2 id="wd-quiz-title" className="mb-2 text-2xl font-semibold">
                        {quiz.title}
                    </h2>
                    <p className="text-neutral-600">
                        {quiz.points} pts | {quiz.questions?.length ?? 0} Questions |{" "}
                        {quiz.published ? "Published" : "Not published"}
                    </p>
                    <p className="mt-4 text-sm text-neutral-500">
                        The full Quiz Details page comes in T24.
                    </p>
                </>
            )}
            <Link href={`/courses/${cid}/quizzes`} className="mt-4 inline-block text-red-600">
                ← Back to Quizzes
            </Link>
        </div>
    );
}
