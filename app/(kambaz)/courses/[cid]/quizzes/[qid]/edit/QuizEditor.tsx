"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuizzesStore, type Quiz } from "../../../../../store/quizzesStore";
import useRole from "../../../../../account/useRole";
import * as client from "../../client";
import { dateProblems } from "../../quizDates";
import { quizPoints } from "../../quizLabels";
import DetailsEditor, { type SetField } from "./DetailsEditor";
import QuestionsEditor from "./QuestionsEditor";

type Tab = "details" | "questions";

// Everything that would make the server refuse the draft, or make no sense, in words. Save is blocked
// while this list isn't empty.
function draftProblems(draft: Quiz, openQuestions: number): string[] {
    const problems: string[] = [];
    if (!draft.title.trim()) problems.push("Give the quiz a title.");
    const wholeNumberAtLeast1 = (n: number) => Number.isInteger(n) && n >= 1;
    if (draft.timeLimit !== 0 && !wholeNumberAtLeast1(draft.timeLimit))
        problems.push("The time limit must be a whole number of minutes, at least 1.");
    if (draft.multipleAttempts && !wholeNumberAtLeast1(draft.howManyAttempts))
        problems.push("How many attempts must be a whole number, at least 1.");
    // A question still open in edit mode has changes that aren't in the draft yet; saving now would
    // quietly lose them.
    if (openQuestions > 0)
        problems.push(
            `${openQuestions} question${openQuestions === 1 ? " is" : "s are"} still open on the Questions tab: click Update Question or Cancel first.`,
        );
    return [...problems, ...dateProblems(draft)];
}

// The Quiz Editor: /courses/:cid/quizzes/:qid/edit?tab=details|questions (faculty only).
// It loads the quiz once and keeps a DRAFT copy in state. Typing changes only the draft; nothing reaches
// the server until Save or Save & Publish. Cancel just leaves, so the draft is thrown away.
export default function QuizEditor() {
    const params = useParams();
    const cid = typeof params.cid === "string" ? params.cid : "";
    const qid = typeof params.qid === "string" ? params.qid : "";
    const router = useRouter();
    // T28: the tab lives in the address (?tab=questions), so a reload or a shared link opens the same
    // tab. Anything else (or nothing) means the default, Details.
    const searchParams = useSearchParams();
    const tab: Tab = searchParams.get("tab") === "questions" ? "questions" : "details";
    const { currentUser, isFaculty } = useRole();
    const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
    const [draft, setDraft] = useState<Quiz>();
    const [loadError, setLoadError] = useState("");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    // Ids of the questions open in edit mode on the Questions tab (T35). Kept here because Save needs it.
    const [editingIds, setEditingIds] = useState<string[]>([]);

    // Students can't edit: send them to the quiz's details page. (The server refuses their saves anyway.)
    useEffect(() => {
        if (currentUser && !isFaculty) router.replace(`/courses/${cid}/quizzes/${qid}`);
    }, [currentUser, isFaculty, router, cid, qid]);

    // Load the quiz once (per quiz id) and make it the draft.
    useEffect(() => {
        let ignore = false;
        const load = async () => {
            try {
                const quiz = await client.findQuizById(qid);
                if (ignore) return;
                setDraft(quiz);
                upsertQuiz(quiz); // so the breadcrumb shows the title, even on a direct load
            } catch (e) {
                if (!ignore) setLoadError(client.errorMessage(e));
            }
        };
        load();
        return () => {
            ignore = true;
        };
    }, [qid, upsertQuiz]);

    // Change one field of the draft. setDraft(current => ...) always starts from the newest draft, so two
    // changes in a row (e.g. tick Multiple Attempts AND set the count to 2) both stick.
    const set: SetField = (field, value) =>
        setDraft((current) => (current ? { ...current, [field]: value } : current));

    const detailsLink = `/courses/${cid}/quizzes/${qid}`;
    if (loadError) {
        return (
            <div>
                <p className="text-red-600">{loadError}</p>
                <Link href={`/courses/${cid}/quizzes`} className="mt-4 inline-block text-red-600">
                    ← Back to Quizzes
                </Link>
            </div>
        );
    }
    if (!draft) return <p className="text-neutral-500">Loading quiz…</p>;

    const problems = draftProblems(draft, editingIds.length);

    // T34: Save -> Quiz Details. Save & Publish -> also publish, then the Quiz List.
    const save = async (publish: boolean) => {
        if (problems.length > 0) return;
        setSaving(true); // disables the buttons so a double-click can't save twice
        setSaveError("");
        try {
            // PUT the whole draft. The server ignores _id/course/points, recomputes points from the
            // questions, and checks every value against the schema.
            const saved = await client.updateQuiz(publish ? { ...draft, published: true } : draft);
            upsertQuiz(saved); // so the list and the breadcrumb show the new title right away
            router.push(publish ? `/courses/${cid}/quizzes` : detailsLink);
        } catch (e) {
            setSaveError(client.errorMessage(e)); // e.g. a 400 from the server's validation
            setSaving(false);
        }
    };

    const tabClass = (name: Tab) =>
        `-mb-px rounded-t border px-4 py-2 no-underline ${
            tab === name
                ? "border-neutral-300 border-b-white bg-white text-neutral-900"
                : "border-transparent text-red-600 hover:bg-neutral-100"
        }`;

    return (
        <div id="wd-quiz-editor">
            {/* Points (sum of the questions) and the published state, like Canvas's editor header. */}
            <div className="mb-3 flex justify-end gap-4 text-sm">
                <span>
                    Points <span id="wd-quiz-editor-points" className="font-semibold">{quizPoints(draft)}</span>
                </span>
                <span className={draft.published ? "text-green-700" : "text-neutral-500"}>
                    {draft.published ? "Published" : "Not Published"}
                </span>
            </div>

            {/* T28: the two tabs. They are links that only change ?tab=, so the draft stays as it is. */}
            <nav className="mb-5 flex border-b border-neutral-300">
                <Link id="wd-quiz-tab-details" href="?tab=details" className={tabClass("details")} replace>
                    Details
                </Link>
                <Link id="wd-quiz-tab-questions" href="?tab=questions" className={tabClass("questions")} replace>
                    Questions
                </Link>
            </nav>

            {/* Both tabs edit the same draft. Both stay on the page and the other one is only hidden, so
                switching tabs keeps everything, even a question that is open half-edited. */}
            <div hidden={tab !== "details"}>
                <DetailsEditor draft={draft} set={set} />
            </div>
            <div hidden={tab !== "questions"}>
                <QuestionsEditor draft={draft} set={set} editingIds={editingIds} setEditingIds={setEditingIds} />
            </div>

            {(problems.length > 0 || saveError) && (
                <ul id="wd-quiz-editor-problems" className="mt-5 list-disc pl-5 text-red-600">
                    {problems.map((problem) => (
                        <li key={problem}>{problem}</li>
                    ))}
                    {saveError && <li>Couldn&apos;t save: {saveError}</li>}
                </ul>
            )}

            {/* T34: Cancel / Save & Publish / Save */}
            <div className="mt-6 flex justify-end gap-2 border-t border-neutral-300 pt-4">
                <button
                    id="wd-quiz-cancel"
                    type="button"
                    className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5"
                    onClick={() => router.push(`/courses/${cid}/quizzes`)} // the draft is simply dropped
                >
                    Cancel
                </button>
                <button
                    id="wd-quiz-save-publish"
                    type="button"
                    disabled={saving || problems.length > 0}
                    className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 disabled:opacity-50"
                    onClick={() => save(true)}
                >
                    Save &amp; Publish
                </button>
                <button
                    id="wd-quiz-save"
                    type="button"
                    disabled={saving || problems.length > 0}
                    className="rounded border-0 bg-red-600 px-3 py-1.5 font-medium text-white disabled:opacity-50"
                    onClick={() => save(false)}
                >
                    {saving ? "Saving…" : "Save"}
                </button>
            </div>
        </div>
    );
}
