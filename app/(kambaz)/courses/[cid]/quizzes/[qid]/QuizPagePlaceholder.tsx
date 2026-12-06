"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

// PLACEHOLDER for quiz pages that later tasks build (editor, preview, take, results). The buttons on
// Quiz Details already link here; each placeholder says which task replaces it.
export default function QuizPagePlaceholder({ name, task }: { name: string; task: string }) {
    const { cid, qid } = useParams<{ cid: string; qid: string }>();
    return (
        <div id="wd-quiz-placeholder">
            <h2 className="mb-2 text-2xl font-semibold">{name}</h2>
            <p className="text-neutral-600">This page comes in {task}.</p>
            <Link href={`/courses/${cid}/quizzes/${qid}`} className="mt-4 inline-block text-red-600">
                ← Back to Quiz Details
            </Link>
        </div>
    );
}
