import { Suspense } from "react";
import QuizEditor from "./QuizEditor";

// /courses/:cid/quizzes/:qid/edit. QuizEditor reads ?tab= with useSearchParams, and Next.js wants
// components that read the address's ?query wrapped in <Suspense> (see next/dist/docs, useSearchParams):
// it shows the fallback until the browser knows the query.
export default function QuizEditorPage() {
    return (
        <Suspense fallback={<p className="text-neutral-500">Loading quiz…</p>}>
            <QuizEditor />
        </Suspense>
    );
}
