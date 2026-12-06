"use client";

import { useEffect, useState } from "react";
import type { Course } from "../../../store/coursesStore";
import type { Quiz } from "../../../store/quizzesStore";
import useRole from "../../../account/useRole";
import * as coursesClient from "../../client";
import * as client from "./client";

// The "Copy" dialog from the ⋮ menu: pick a course, then the server copies the quiz into it.
// Faculty can copy into the courses they teach (the dashboard's "My Courses"); admins into any course.
// The current course is always offered, so a quiz can be duplicated where it is.
export default function CopyQuizDialog({
    quiz,
    currentCourseId,
    onCopied,
    onClose,
}: {
    quiz: Quiz;
    currentCourseId: string;
    onCopied: (copy: Quiz, course: Course | undefined) => void;
    onClose: () => void;
}) {
    const { isAdmin } = useRole();
    const [courses, setCourses] = useState<Course[]>();
    const [targetId, setTargetId] = useState(currentCourseId);
    const [copying, setCopying] = useState(false);
    const [error, setError] = useState("");

    // Load the courses to choose from once, when the dialog opens.
    useEffect(() => {
        let ignore = false;
        const load = async () => {
            try {
                const list = isAdmin ? await coursesClient.fetchAllCourses() : await coursesClient.findMyCourses();
                // Make sure the current course is in the list even if this user didn't create it.
                if (!list.some((c) => c._id === currentCourseId)) {
                    list.unshift(await coursesClient.findCourseById(currentCourseId));
                }
                if (!ignore) setCourses(list);
            } catch (e) {
                if (!ignore) setError(client.errorMessage(e));
            }
        };
        load();
        return () => {
            ignore = true;
        };
    }, [isAdmin, currentCourseId]);

    const onCopy = async () => {
        setCopying(true); // no double copies from a double-click
        setError("");
        try {
            const copy = await client.copyQuiz(quiz._id, targetId);
            onCopied(copy, courses?.find((c) => c._id === targetId));
        } catch (e) {
            setError(client.errorMessage(e));
            setCopying(false);
        }
    };

    return (
        // Same look as the "Add Module" dialog: a dark see-through layer over the page, a white box on top.
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" id="wd-copy-quiz-dialog">
            <div className="w-full max-w-md rounded-lg bg-white shadow-lg" role="dialog" aria-labelledby="wd-copy-quiz-heading">
                <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
                    <h3 id="wd-copy-quiz-heading" className="m-0 text-lg font-semibold">
                        Copy “{quiz.title}”
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="border-0 bg-transparent text-2xl leading-none text-neutral-500"
                        aria-label="Close"
                    >
                        ×
                    </button>
                </div>
                <div className="px-4 py-3">
                    <label htmlFor="wd-copy-quiz-course" className="mb-1 block text-sm text-neutral-600">
                        Copy to course
                    </label>
                    {courses ? (
                        <select
                            id="wd-copy-quiz-course"
                            className="w-full rounded border border-neutral-300 px-3 py-1.5"
                            value={targetId}
                            onChange={(e) => setTargetId(e.target.value)}
                        >
                            {courses.map((course) => (
                                <option key={course._id} value={course._id}>
                                    {course.number ? `${course.number} ${course.name}` : course.name}
                                    {course._id === currentCourseId ? " (this course)" : ""}
                                </option>
                            ))}
                        </select>
                    ) : (
                        !error && <p className="text-neutral-500">Loading courses…</p>
                    )}
                    <p className="mt-2 text-sm text-neutral-500">
                        The copy keeps the settings and questions and starts unpublished.
                    </p>
                    {error && <p className="mt-2 text-red-600">{error}</p>}
                </div>
                <div className="flex justify-end gap-2 border-t border-neutral-200 px-4 py-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
                        id="wd-copy-quiz-cancel"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onCopy}
                        disabled={!courses || copying}
                        className="rounded border-0 bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60"
                        id="wd-copy-quiz-submit"
                    >
                        {copying ? "Copying…" : "Copy"}
                    </button>
                </div>
            </div>
        </div>
    );
}
