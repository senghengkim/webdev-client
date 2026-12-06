"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPlus, FaSearch } from "react-icons/fa";
import QuizItem from "./QuizItem";
import { useQuizzesStore } from "../../../store/quizzesStore";
import useRole from "../../../account/useRole";
import * as client from "./client";

// The Quiz List for the current course. Faculty see every quiz (published or not); students only see
// published ones, because the server filters them out before they reach the browser.
export default function Quizzes() {
    const params = useParams();
    const cid = typeof params.cid === "string" ? params.cid : "";
    const { currentUser, isFaculty } = useRole();
    const quizzes = useQuizzesStore((state) => state.quizzes);
    const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
    const [search, setSearch] = useState("");
    // Which course the store's list belongs to, and why loading failed (if it did). The store is shared
    // by every course, so until the new course's list arrives we show "Loading" instead of the old one.
    const [loadedCid, setLoadedCid] = useState<string>();
    const [error, setError] = useState("");
    const router = useRouter();
    const addQuiz = useQuizzesStore((state) => state.addQuiz);
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState("");

    // Load this course's quizzes whenever the course (cid) or the signed-in user changes:
    // a different course has a different list, and faculty and students get different lists.
    useEffect(() => {
        let ignore = false; // set when cid changes mid-request, so a late answer can't overwrite the new one
        const load = async () => {
            try {
                const list = await client.findQuizzesForCourse(cid);
                if (ignore) return;
                setQuizzes(list);
                setError("");
            } catch (e) {
                if (ignore) return;
                setQuizzes([]);
                setError(client.errorMessage(e)); // e.g. "You are not enrolled in this course."
            }
            setCreateError(""); // a "+ Quiz" error from the previous course doesn't belong here
            setLoadedCid(cid);
        };
        load();
        return () => {
            ignore = true;
        };
    }, [cid, currentUser?._id, setQuizzes]);

    // "+ Quiz" (faculty only). The server creates the quiz with every default filled in ("Unnamed Quiz",
    // 20 minutes, unpublished, ...), so we send nothing. Then we add it to the list and open it.
    const onAddQuiz = async () => {
        setCreating(true); // disables the button so a double-click can't create two quizzes
        setCreateError("");
        try {
            const quiz = await client.createQuiz(cid);
            addQuiz(quiz);
            router.push(`/courses/${cid}/quizzes/${quiz._id}`);
        } catch (e) {
            setCreateError(client.errorMessage(e)); // e.g. "Only FACULTY or ADMIN can do this."
            setCreating(false);
        }
    };

    const loading = loadedCid !== cid;
    const visibleQuizzes = quizzes.filter((quiz) =>
        quiz.title.toLowerCase().includes(search.toLowerCase()),
    );

    return (
        <div id="wd-quizzes">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="relative">
                    <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
                    <input
                        id="wd-search-quiz"
                        placeholder="Search for Quiz"
                        className="rounded border py-1.5 pr-3 pl-9 text-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                {isFaculty && (
                    <button
                        id="wd-add-quiz"
                        type="button"
                        disabled={creating}
                        onClick={onAddQuiz}
                        className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
                    >
                        <FaPlus /> {creating ? "Creating…" : "Quiz"}
                    </button>
                )}
            </div>
            {createError && (
                <p id="wd-add-quiz-error" className="mb-3 text-red-600">
                    Couldn&apos;t create the quiz: {createError}
                </p>
            )}

            <h3 id="wd-quizzes-title" className="mb-3 rounded bg-neutral-200 p-3 text-lg">
                Assignment Quizzes
            </h3>

            {loading ? (
                <p className="text-neutral-500">Loading quizzes…</p>
            ) : error ? (
                <p id="wd-quizzes-error" className="text-red-600">
                    {error}
                </p>
            ) : quizzes.length === 0 ? (
                <p id="wd-quizzes-empty" className="text-neutral-600">
                    {isFaculty ? "No quizzes yet. Click + Quiz to add one." : "No quizzes available yet."}
                </p>
            ) : visibleQuizzes.length === 0 ? (
                <p className="text-neutral-600">No quizzes match “{search}”.</p>
            ) : (
                <ul id="wd-quiz-list" className="m-0 list-none p-0">
                    {visibleQuizzes.map((quiz) => (
                        <QuizItem key={quiz._id} cid={cid} quiz={quiz} />
                    ))}
                </ul>
            )}
        </div>
    );
}
