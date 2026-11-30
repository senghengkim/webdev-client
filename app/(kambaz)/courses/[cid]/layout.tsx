"use client";

import { ReactNode, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import { useCoursesStore, type Course } from "../../store/coursesStore";
import * as client from "../client";

export default function CoursesLayout({
                                          children,
                                      }: Readonly<{
    children: ReactNode;
}>) {
    const { cid } = useParams();
    const courseId = typeof cid === "string" ? cid : "";
    const courses = useCoursesStore((state) => state.courses);
    const cachedCourse = courses.find((c) => c._id === courseId);
    // On a direct load the store cache is empty, so ask the server for the course instead.
    const [fetchedCourse, setFetchedCourse] = useState<Course | undefined>();
    useEffect(() => {
        if (cachedCourse) return;
        let ignore = false;
        client
            .fetchAllCourses()
            .then((all) => {
                if (!ignore) setFetchedCourse(all.find((c) => c._id === courseId));
            })
            .catch(() => {});
        return () => {
            ignore = true;
        };
    }, [courseId, cachedCourse]);
    const course =
        cachedCourse ?? (fetchedCourse?._id === courseId ? fetchedCourse : undefined);
    const [showCourseNav, setShowCourseNav] = useState(true);

    return (
        <div id="wd-courses">
            <h2 className="text-2xl font-semibold text-red-600">
                <FaAlignJustify
                    className="me-4 mb-1 inline cursor-pointer text-xl"
                    onClick={() => setShowCourseNav(!showCourseNav)}
                    title="Toggle course navigation"
                />
                <Breadcrumb course={course} />
            </h2>
            <hr className="my-3" />
            <div className="flex gap-4">
                {showCourseNav ? (
                    <div className="hidden w-[140px] shrink-0 md:block">
                        <CourseNavigation cid={courseId} />
                    </div>
                ) : null}
                <div className="min-w-0 flex-1">{children}</div>
            </div>
        </div>
    );
}