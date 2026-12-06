"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import CourseCard from "./CourseCard";
import { emptyCourse, useCoursesStore, type Course } from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import { useEnrollmentsStore } from "../store/enrollmentsStore";
import * as client from "../courses/client";
import * as enrollmentsClient from "../enrollments/client";
import useRole from "../account/useRole";

const messageFrom = (e: unknown) =>
    axios.isAxiosError(e) ? (e.response?.data?.message ?? e.message) : String(e);

export default function Dashboard() {
    const { currentUser } = useAccountContext();
    // Only faculty (and admins) can create, edit, or delete courses.
    const { isFaculty: canManageCourses } = useRole();
    const courses = useCoursesStore((state) => state.courses);
    const setCourses = useCoursesStore((state) => state.setCourses);
    const addCourse = useCoursesStore((state) => state.addCourse);
    const updateCourse = useCoursesStore((state) => state.updateCourse);
    const deleteCourse = useCoursesStore((state) => state.deleteCourse);
    const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
    const addEnrollment = useEnrollmentsStore((state) => state.addEnrollment);
    const unenroll = useEnrollmentsStore((state) => state.unenroll);
    const [course, setCourse] = useState<Course>(emptyCourse);
    const [showAllCourses, setShowAllCourses] = useState(false);
    // Students (and signed-in non-faculty) can browse every course to enroll; faculty only ever
    // see the courses they created, so for them the toggle is hidden and this stays false.
    const canBrowse = !!currentUser && !canManageCourses;
    const browsing = canBrowse && showAllCourses;
    const [error, setError] = useState<string | null>(null);

    // The server is the source of truth: reload when the user or the all/mine toggle changes.
    // "My courses" (/users/current/courses) is decided by the server: faculty get the courses
    // they created, students the courses they're enrolled in.
    useEffect(() => {
        const load = async () => {
            try {
                setCourses(
                    currentUser && !browsing
                        ? await client.findMyCourses()
                        : await client.fetchAllCourses(),
                );
            } catch {
                setCourses([]);
            }
        };
        load();
    }, [currentUser, browsing, setCourses]);

    // Enrollments drive the Enroll/Unenroll buttons on each card.
    useEffect(() => {
        enrollmentsClient
            .fetchAllEnrollments()
            .then(setEnrollments)
            .catch(() => setEnrollments([]));
    }, [currentUser, setEnrollments]);

    const onAddCourse = async () => {
        try {
            const newCourse = await client.createCourse(course);
            addCourse(newCourse);
            // The server enrolled the creator; refresh the enrollment cache from it.
            setEnrollments(await enrollmentsClient.fetchAllEnrollments());
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };
    const onUpdateCourse = async () => {
        try {
            const saved = await client.updateCourse(course);
            updateCourse(saved);
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };
    const onEnroll = async (courseId: string) => {
        if (!currentUser) return;
        try {
            addEnrollment(await enrollmentsClient.enrollIntoCourse(currentUser._id, courseId));
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };
    const onUnenroll = async (courseId: string) => {
        if (!currentUser) return;
        try {
            await enrollmentsClient.unenrollFromCourse(currentUser._id, courseId);
            unenroll(currentUser._id, courseId);
            // In the "my courses" view an unenrolled course should disappear.
            if (!browsing) deleteCourse(courseId);
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };
    const onDeleteCourse = async (courseId: string) => {
        try {
            await client.deleteCourse(courseId);
            deleteCourse(courseId);
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };

    return (
        <div id="wd-dashboard">
            <div className="flex items-center justify-between gap-3">
                <h1 id="wd-dashboard-title">Dashboard</h1>
                {/* Switches between "my courses" and every course (where students enroll). */}
                {canBrowse && (
                    <button
                        type="button"
                        id="wd-enrollments-toggle"
                        aria-pressed={browsing}
                        className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                        onClick={() => setShowAllCourses((showAll) => !showAll)}
                    >
                        {browsing ? "My courses" : "Browse all courses"}
                    </button>
                )}
            </div>
            <hr />
            {error && (
                <p id="wd-dashboard-error" className="my-2 rounded bg-red-100 px-3 py-2 text-red-800">
                    {error}
                </p>
            )}
            {canManageCourses && (
                <>
                    <h5 className="flex flex-wrap items-center gap-2">
                        New Course
                        <button
                            type="button"
                            className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                            id="wd-add-new-course-click"
                            onClick={onAddCourse}
                        >
                            Add
                        </button>
                        {/* The form starts as emptyCourse (_id "0"); only a card's Edit button fills in a real _id.
                            Until then there is nothing to update, so the server would answer "Course 0 not found". */}
                        <button
                            type="button"
                            className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
                            id="wd-update-course-click"
                            onClick={onUpdateCourse}
                            disabled={course._id === emptyCourse._id}
                            title={
                                course._id === emptyCourse._id
                                    ? "Click Edit on a course first"
                                    : `Update ${course.name}`
                            }
                        >
                            Update
                        </button>
                    </h5>
                    <input
                        className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
                        value={course.name}
                        onChange={(e) => setCourse({ ...course, name: e.target.value })}
                        id="wd-course-name"
                    />
                    <textarea
                        className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
                        rows={3}
                        value={course.description}
                        onChange={(e) => setCourse({ ...course, description: e.target.value })}
                        id="wd-course-description"
                    />
                    <input
                        className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
                        value={course.number}
                        onChange={(e) => setCourse({ ...course, number: e.target.value })}
                        id="wd-course-number"
                    />
                    <input
                        type="date"
                        className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
                        value={course.startDate}
                        onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
                        id="wd-course-start-date"
                    />
                </>
            )}
            <hr />
            <h2 id="wd-dashboard-published">
                {currentUser && !browsing ? "My Courses" : "All Courses"} ({courses.length})
            </h2>
            <hr />
            {/* An empty "my courses" view says what to do next instead of showing nothing. */}
            {browsing && (
                <p id="wd-dashboard-browse-hint" className="my-3 text-neutral-600">
                    Click Enroll on a course to add it to My courses.
                </p>
            )}
            {currentUser && !browsing && courses.length === 0 && (
                <p id="wd-dashboard-empty" className="my-3 text-neutral-600">
                    {canManageCourses
                        ? "You haven't created any courses yet. Fill in New Course above and click Add."
                        : "You're not enrolled in any courses yet. Click Browse all courses to find one and enroll."}
                </p>
            )}
            <div
                id="wd-dashboard-courses"
                className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
            >
                {courses.map((c) => (
                    <CourseCard
                        key={c._id}
                        course={c}
                        canManage={canManageCourses}
                        // MongoDB stores dates as Date, so they arrive as "2023-01-10T00:00:00.000Z";
                        // a date input only accepts "2023-01-10".
                        onEdit={() =>
                            setCourse({
                                ...c,
                                startDate: c.startDate?.slice(0, 10) ?? "",
                                endDate: c.endDate?.slice(0, 10) ?? "",
                            })
                        }
                        onDelete={() => onDeleteCourse(c._id)}
                        onEnroll={() => onEnroll(c._id)}
                        onUnenroll={() => onUnenroll(c._id)}
                    />
                ))}
            </div>
        </div>
    );
}
