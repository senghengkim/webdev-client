import Link from "next/link";
import { FaBan, FaRocket } from "react-icons/fa";
import GreenCheckmark from "../modules/GreenCheckmark";
import type { Quiz } from "../../../store/quizzesStore";

// One row of the Quiz List: rocket icon, title (links to Quiz Details), a details line, and the
// published status on the right (✅ published, 🚫 not yet). T20 makes the status clickable for
// faculty and T22 fills in the full details line (availability and due date).
export default function QuizItem({ cid, quiz }: { cid: string; quiz: Quiz }) {
    const questionCount = quiz.questionCount ?? quiz.questions?.length ?? 0;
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
                    {quiz.points} pts | {questionCount} {questionCount === 1 ? "Question" : "Questions"}
                </div>
            </div>
            <span
                className="wd-quiz-status shrink-0"
                title={quiz.published ? "Published" : "Not published"}
            >
                {quiz.published ? <GreenCheckmark /> : <FaBan className="text-xl text-neutral-500" />}
            </span>
        </li>
    );
}
