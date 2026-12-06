"use client";

import { usePathname } from "next/navigation";
import { useQuizzesStore } from "../../store/quizzesStore";

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// "Course name > Section", from the address. For a single quiz (/courses/RS101/quizzes/<id>[/edit])
// it shows "Course name > Quizzes > Quiz title [> Edit]": the title comes from the quizzes store,
// which the Quiz List and Quiz Details pages fill in.
export default function Breadcrumb({
                                       course,
                                   }: {
    course: { name: string } | undefined;
}) {
    const pathname = usePathname() ?? "";
    const parts = pathname.split("/").filter(Boolean); // ["courses", "RS101", "quizzes", "<id>", "edit"]
    const quizId = parts[2] === "quizzes" ? parts[3] : undefined;
    const quizTitle = useQuizzesStore((state) => state.quizzes.find((q) => q._id === quizId)?.title);

    let label: string;
    if (quizId) {
        const page = parts[4]; // "edit", "preview", "take", "results" or nothing
        label = ["Quizzes", quizTitle ?? "Quiz", ...(page ? [capitalize(page)] : [])].join(" > ");
    } else {
        const section = parts[parts.length - 1] ?? "";
        label = section === "table" ? "People" : capitalize(section);
    }
    return (
        <span>
      {course?.name} &gt; {label}
    </span>
    );
}
