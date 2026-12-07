import Link from "next/link";
import { FaBan, FaRocket } from "react-icons/fa";
import GreenCheckmark from "../modules/GreenCheckmark";
import QuizContextMenu, { type SortBy } from "./QuizContextMenu";
import type { Attempt, Quiz } from "../../../store/quizzesStore";
import { formatQuizDate, getAvailability } from "./quizDates";

// What the ⋮ menu items do. The page passes these only for faculty; students get no menu.
export type QuizActions = {
    onEdit: () => void;
    onDelete: () => void;
    onTogglePublish: () => void;
    onCopy: () => void;
    sortBy: SortBy; // the list's current order, ticked in the menu
    onSort: (sortBy: SortBy) => void;
};

// One row of the Quiz List: rocket icon, title (links to Quiz Details), a details line, the
// published status (✅ published, 🚫 not yet; faculty can click it to flip it) and, for faculty, the
// ⋮ menu. The details line reads e.g. "Closed | Due Dec 20 at 6:59 PM | 9 pts | 3 Questions", and a
// student who has taken the quiz also sees "Score: 5 / 9".
export default function QuizItem({
    cid,
    quiz,
    actions,
    now,
    lastAttempt,
}: {
    cid: string;
    quiz: Quiz;
    actions?: QuizActions;
    now: number; // the time "Available / Closed" is worked out against
    lastAttempt?: Pick<Attempt, "score" | "maxScore">; // students: their latest attempt, if any
}) {
    const questionCount = quiz.questionCount ?? quiz.questions?.length ?? 0;
    const availability = getAvailability(quiz, now);
    // Only the parts that exist: no due date -> no "Due ..." part.
    const details = [
        quiz.dueDate && `Due ${formatQuizDate(quiz.dueDate)}`,
        `${quiz.points} pts`,
        `${questionCount} ${questionCount === 1 ? "Question" : "Questions"}`,
    ].filter(Boolean);
    const statusIcon = quiz.published ? <GreenCheckmark /> : <FaBan className="text-xl text-neutral-500" />;
    return (
        <li
            className={`wd-quiz-list-item mb-3 flex items-center gap-3 border border-l-[3px] border-neutral-300 bg-white p-3 ${
                quiz.published ? "border-l-green-600" : "border-l-neutral-400"
            }`}
        >
            <FaRocket
                className={`shrink-0 text-xl ${quiz.published ? "text-green-700" : "text-neutral-400"}`}
            />
            <div className="min-w-0 flex-1">
                <Link
                    href={`/courses/${cid}/quizzes/${quiz._id}`}
                    className="wd-quiz-link font-semibold text-neutral-900 no-underline"
                >
                    {quiz.title}
                </Link>
                <div className="wd-quiz-details mt-1 text-sm text-neutral-600">
                    <span className={`wd-quiz-availability font-semibold ${availability.status === "OPEN" ? "text-green-700" : "text-neutral-800"}`}>
                        {availability.label}
                    </span>
                    {details.map((part) => ` | ${part}`)}
                </div>
                {lastAttempt && (
                    <div className="wd-quiz-score mt-1 text-sm text-neutral-800">
                        Score: {lastAttempt.score} / {lastAttempt.maxScore}
                    </div>
                )}
            </div>
            {actions ? (
                // Faculty: the icon is a button that publishes / unpublishes (the same call as the ⋮ menu).
                <button
                    type="button"
                    className="wd-quiz-status shrink-0 cursor-pointer rounded border-0 bg-transparent p-1 hover:bg-neutral-100"
                    title={quiz.published ? "Published. Click to unpublish." : "Not published. Click to publish."}
                    aria-label={quiz.published ? `Unpublish ${quiz.title}` : `Publish ${quiz.title}`}
                    onClick={actions.onTogglePublish}
                >
                    {statusIcon}
                </button>
            ) : (
                // Students only ever see published quizzes, so for them it's just the ✅.
                <span className="wd-quiz-status shrink-0" title={quiz.published ? "Published" : "Not published"}>
                    {statusIcon}
                </span>
            )}
            {actions && (
                <QuizContextMenu
                    quizId={quiz._id}
                    title={quiz.title}
                    published={quiz.published}
                    {...actions}
                />
            )}
        </li>
    );
}
