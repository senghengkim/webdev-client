import type { Quiz } from "../../../store/quizzesStore";

// Date helpers for quizzes, shared by the Quiz List and (later) the Quiz Details and Take Quiz pages.
// The server sends dates as ISO strings like "2026-12-20T23:59:00.000Z" (UTC). new Date(...) turns that
// into a moment in time, and toLocaleString shows it in the viewer's own time zone.

// "Dec 20 at 6:59 PM" (in the viewer's time zone), or "" when there's no date.
export function formatQuizDate(iso?: string | null): string {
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

// ---- For <input type="datetime-local"> in the quiz editor ----
// That input shows and returns LOCAL time as text without a time zone, e.g. "2026-12-20T18:59".
// The server stores UTC ISO strings, e.g. "2026-12-20T23:59:00.000Z". These two convert between them.

// "2026-12-20T23:59:00.000Z" -> "2026-12-20T18:59" (in Boston, UTC-5). "" when there's no date.
export function toLocalInput(iso?: string | null): string {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    // toISOString() always gives UTC, so shift the time by the local offset first, then cut off the
    // seconds and the "Z".
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
    return local.toISOString().slice(0, 16);
}

// "2026-12-20T18:59" (local) -> "2026-12-20T23:59:00.000Z". An empty input (date cleared) -> null.
export function fromLocalInput(value: string): string | null {
    if (!value) return null;
    const date = new Date(value); // text without a zone is read as local time
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

// The editor's date rule: Available from <= Due <= Until (only for the dates that are set).
// Returns the problems in words, or [] when the dates are fine.
export function dateProblems(quiz: Pick<Quiz, "availableDate" | "dueDate" | "untilDate">): string[] {
    const time = (iso?: string | null) => (iso ? new Date(iso).getTime() : undefined);
    const available = time(quiz.availableDate);
    const due = time(quiz.dueDate);
    const until = time(quiz.untilDate);
    const problems: string[] = [];
    if (available !== undefined && due !== undefined && available > due)
        problems.push("The due date can't be before the Available from date.");
    if (due !== undefined && until !== undefined && due > until)
        problems.push("The Until date can't be before the due date.");
    if (available !== undefined && until !== undefined && available > until)
        problems.push("The Until date can't be before the Available from date.");
    return problems;
}
