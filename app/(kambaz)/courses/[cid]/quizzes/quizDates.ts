import type { Quiz } from "../../../store/quizzesStore";

// Date helpers for quizzes, shared by the Quiz List and (later) the Quiz Details and Take Quiz pages.
// The server sends dates as ISO strings like "2026-12-20T23:59:00.000Z" (UTC). new Date(...) turns that
// into a moment in time, and toLocaleString shows it in the viewer's own time zone.

// "Dec 20 at 6:59 PM" (in the viewer's time zone), or "" when there's no date.
export function formatQuizDate(iso?: string): string {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    const day = date.toLocaleString("en-US", { month: "short", day: "numeric" });
    const time = date.toLocaleString("en-US", { hour: "numeric", minute: "2-digit" });
    return `${day} at ${time}`;
}

export type Availability =
    | { status: "NOT_YET"; label: string } // before "Available from"
    | { status: "OPEN"; label: string } // between the two dates (or no dates set)
    | { status: "CLOSED"; label: string }; // after "Until"

// Is the quiz open right now? A missing date means "open on that side": no availableDate means it's
// already available, no untilDate means it never closes.
export function getAvailability(quiz: Pick<Quiz, "availableDate" | "untilDate">, now: number): Availability {
    const from = quiz.availableDate ? new Date(quiz.availableDate).getTime() : -Infinity;
    const until = quiz.untilDate ? new Date(quiz.untilDate).getTime() : Infinity;
    if (now < from) return { status: "NOT_YET", label: `Not available until ${formatQuizDate(quiz.availableDate)}` };
    if (now > until) return { status: "CLOSED", label: "Closed" };
    return { status: "OPEN", label: "Available" };
}
