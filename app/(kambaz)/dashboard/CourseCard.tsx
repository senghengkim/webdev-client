"use client";

import Link from "next/link";
import Image from "next/image";
import { type Course } from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import { useEnrollmentsStore } from "../store/enrollmentsStore";
import useRole from "../account/useRole";

export default function CourseCard({
    course,
    canManage,
    onEdit,
    onDelete,
    onEnroll,
    onUnenroll,
}: {
    course: Course;
    canManage: boolean;
    onEdit: () => void;
    onDelete: () => void;
    onEnroll: () => void;
    onUnenroll: () => void;
}) {
    const { currentUser } = useAccountContext();
    // Faculty own the courses they create; enrolling is for everyone else.
    const { isFaculty } = useRole();
    const enrollments = useEnrollmentsStore((state) => state.enrollments);
    const isEnrolled = currentUser
        ? enrollments.some((e) => e.user === currentUser._id && e.course === course._id)
        : false;

    return (
        <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
            <Link
                href={`/courses/${course._id}/home`}
                className="wd-dashboard-course-link block text-neutral-900 no-underline"
            >
                <Image
                    src={course.image}
                    width={300}
                    height={160}
                    alt={course.name}
                    className="h-40 w-full object-cover"
                />
                <div className="p-4">
                    <h5 className="wd-dashboard-course-title m-0 mb-2 truncate text-lg font-semibold whitespace-nowrap">
                        {course.name}
                    </h5>
                    <p className="wd-dashboard-course-description m-0 mb-3 h-[100px] overflow-hidden text-sm text-neutral-600">
                        {course.description}
                    </p>
                    <button
                        type="button"
                        className="inline-flex items-center justify-center rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                    >
                        Go
                    </button>
                    {currentUser && !isFaculty && (
                        <button
                            type="button"
                            id={isEnrolled ? "wd-unenroll-course" : "wd-enroll-course"}
                            className={`ms-2 inline-flex items-center justify-center rounded px-3 py-1.5 text-sm font-medium text-white ${isEnrolled ? "bg-red-600" : "bg-green-600"}`}
                            onClick={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                if (isEnrolled) {
                                    onUnenroll();
                                } else {
                                    onEnroll();
                                }
                            }}
                        >
                            {isEnrolled ? "Unenroll" : "Enroll"}
                        </button>
                    )}
                    {canManage && (
                        <>
                            <button
                                type="button"
                                id="wd-edit-course-click"
                                className="ms-2 inline-flex items-center justify-center rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
                                onClick={(event) => {
                                    event.preventDefault();
                                    onEdit();
                                }}
                            >
                                Edit
                            </button>
                            <button
                                type="button"
                                id="wd-delete-course-click"
                                className="ms-2 inline-flex items-center justify-center rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
                                onClick={(event) => {
                                    event.preventDefault();
                                    onDelete();
                                }}
                            >
                                Delete
                            </button>
                        </>
                    )}
                </div>
            </Link>
        </div>
    );
}