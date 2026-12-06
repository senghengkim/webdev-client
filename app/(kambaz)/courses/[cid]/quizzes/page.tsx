"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPlus, FaSearch } from "react-icons/fa";
import QuizItem from "./QuizItem";
import CopyQuizDialog from "./CopyQuizDialog";
import { useQuizzesStore, type Attempt, type Quiz } from "../../../store/quizzesStore";
import useRole from "../../../account/useRole";
import * as client from "./client";

// How the list can be sorted. "created" keeps the server's order (oldest quiz first).
type SortBy = "created" | "title" | "dueDate" | "availableDate";

// Returns a sorted COPY of the list (sort() changes the array it's called on, and the store's array
// must not be changed directly). Quizzes without the date go to the bottom.
function sortQuizzes(quizzes: Quiz[], sortBy: SortBy): Quiz[] {
    if (sortBy === "created") return quizzes;
    if (sortBy === "title") {
        // numeric: true puts "Quiz 2" before "Quiz 10"
        return [...quizzes].sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }));
    }
    const time = (quiz: Quiz) => {
        const date = quiz[sortBy]; // quiz.dueDate or quiz.availableDate
        return date ? new Date(date).getTime() : Infinity; // no date -> last
    };
    return [...quizzes].sort((a, b) => time(a) - time(b));
}

// The Quiz List for the current course. Faculty see every quiz (published or not); students only see
// published ones, because the server filters them out before they reach the browser.
export default function Quizzes() {
    const params = useParams();
    const cid = typeof params.cid === "string" ? params.cid : "";
    const router = useRouter();
    const { currentUser, isFaculty, isStudent } = useRole();
    const quizzes = useQuizzesStore((state) => state.quizzes);
    const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
    const addQuiz = useQuizzesStore((state) => state.addQuiz);
    const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
    const deleteQuiz = useQuizzesStore((state) => state.deleteQuiz);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState<SortBy>("created");
    // Which course the store's list belongs to, and why loading failed (if it did). The store is shared
    // by every course, so until the new course's list arrives we show "Loading" instead of the old one.
    const [loadedCid, setLoadedCid] = useState<string>();
    const [error, setError] = useState("");
    const [creating, setCreating] = useState(false);
    // The message when "+ Quiz", Delete or Publish/Unpublish fails, e.g. "Couldn't delete …: <reason>".
    const [actionError, setActionError] = useState("");
    // The time "Available / Closed / Not available until" is worked out against. It's set when the list
    // loads (not on every render), so it only changes when the page loads the list again.
    const [now, setNow] = useState(() => Date.now());
    // Students: their latest attempt at each quiz in this course, by quiz id, for "Score: 5 / 9".
    const [lastAttempts, setLastAttempts] = useState<Record<string, Attempt>>({});
    // The quiz whose "Copy" dialog is open (none when closed), and the "Copied ..." message afterwards.
    const [copying, setCopying] = useState<Quiz>();
    const [notice, setNotice] = useState("");

    // Load this course's quizzes whenever the course (cid) or the signed-in user changes:
    // a different course has a different list, and faculty and students get different lists.
    useEffect(() => {
        let ignore = false; // set when cid changes mid-request, so a late answer can't overwrite the new one
        const load = async () => {
            try {
                // Students also need their scores. Both requests go out at the same time (Promise.all);
                // faculty don't take quizzes, so they skip the second one.
                const [list, attempts] = await Promise.all([
                    client.findQuizzesForCourse(cid),
                    isStudent ? client.findLatestAttemptsForCourse(cid) : Promise.resolve([]),
                ]);
                if (ignore) return;
                setQuizzes(list);
                // [{ quiz: "q1", score: 5, ... }, ...] -> { q1: { quiz: "q1", score: 5, ... }, ... }
                setLastAttempts(Object.fromEntries(attempts.map((attempt) => [attempt.quiz, attempt])));
                setError("");
            } catch (e) {
                if (ignore) return;
                setQuizzes([]);
                setLastAttempts({});
                setError(client.errorMessage(e)); // e.g. "You are not enrolled in this course."
            }
            setNow(Date.now());
            setActionError(""); // messages from the previous course don't belong here
            setNotice("");
            setLoadedCid(cid);
        };
        load();
        return () => {
            ignore = true;
        };
    }, [cid, currentUser?._id, isStudent, setQuizzes]);

    // "+ Quiz" (faculty only). The server creates the quiz with every default filled in ("Unnamed Quiz",
    // 20 minutes, unpublished, ...), so we send nothing. Then we add it to the list and open it.
    const onAddQuiz = async () => {
        setCreating(true); // disables the button so a double-click can't create two quizzes
        setActionError("");
        setNotice("");
        try {
            const quiz = await client.createQuiz(cid);
            addQuiz(quiz);
            router.push(`/courses/${cid}/quizzes/${quiz._id}`);
        } catch (e) {
            setActionError(`Couldn't create the quiz: ${client.errorMessage(e)}`);
            setCreating(false);
        }
    };

    // ⋮ -> Delete: ask first, delete on the server (it also deletes every attempt), then drop the row.
    // We stay on the list.
    const onDeleteQuiz = async (quiz: Quiz) => {
        if (!window.confirm(`Delete "${quiz.title}"? Students' attempts at it are deleted too.`)) return;
        setActionError("");
        try {
            await client.deleteQuiz(quiz._id);
            deleteQuiz(quiz._id);
        } catch (e) {
            setActionError(`Couldn't delete "${quiz.title}": ${client.errorMessage(e)}`);
        }
    };

    // ⋮ -> Publish / Unpublish: flip it on the server, then show the saved state.
    const onTogglePublish = async (quiz: Quiz) => {
        setActionError("");
        try {
            const saved = await client.setQuizPublished(quiz._id, !quiz.published);
            // The server sends the full quiz back; keep the list-only fields (questionCount,
            // hasAccessCode) from the row and take everything else from what was saved.
            updateQuiz({ ...quiz, ...saved });
        } catch (e) {
            setActionError(`Couldn't change "${quiz.title}": ${client.errorMessage(e)}`);
        }
    };

    // The Copy dialog finished: if the copy went into this course, add it to the list (with
    // questionCount, which the list rows use); either way say where it went.
    const onCopied = (copy: Quiz, course?: { name: string; number?: string }) => {
        if (copy.course === cid) addQuiz({ ...copy, questionCount: copy.questions?.length ?? 0 });
        setNotice(`Copied as "${copy.title}" (unpublished) to ${course ? course.number || course.name : copy.course}.`);
        setCopying(undefined);
    };

    const loading = loadedCid !== cid;
    const visibleQuizzes = sortQuizzes(
        quizzes.filter((quiz) => quiz.title.toLowerCase().includes(search.toLowerCase())),
        sortBy,
    );

    return (
        <div id="wd-quizzes">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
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
                    <label className="flex items-center gap-1 text-sm text-neutral-600">
                        Sort by
                        <select
                            id="wd-sort-quizzes"
                            className="rounded border px-2 py-1.5 text-sm"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as SortBy)}
                        >
                            <option value="created">Date created</option>
                            <option value="title">Name</option>
                            <option value="dueDate">Due date</option>
                            <option value="availableDate">Available date</option>
                        </select>
                    </label>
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
            {notice && (
                <p id="wd-quiz-notice" className="mb-3 text-green-700">
                    {notice}
                </p>
            )}
            {actionError && (
                <p id="wd-quiz-action-error" className="mb-3 text-red-600">
                    {actionError}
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
                        <QuizItem
                            key={quiz._id}
                            cid={cid}
                            quiz={quiz}
                            now={now}
                            lastAttempt={lastAttempts[quiz._id]}
                            // Only faculty get the ⋮ menu. The server also refuses these for students.
                            actions={
                                isFaculty
                                    ? {
                                          onEdit: () => router.push(`/courses/${cid}/quizzes/${quiz._id}`),
                                          onDelete: () => onDeleteQuiz(quiz),
                                          onTogglePublish: () => onTogglePublish(quiz),
                                          onCopy: () => {
                                              setNotice("");
                                              setCopying(quiz);
                                          },
                                      }
                                    : undefined
                            }
                        />
                    ))}
                </ul>
            )}
            {copying && (
                <CopyQuizDialog
                    quiz={copying}
                    currentCourseId={cid}
                    onCopied={onCopied}
                    onClose={() => setCopying(undefined)}
                />
            )}
        </div>
    );
}
