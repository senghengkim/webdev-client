import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type GradedAnswer = {
    question: string;
    choice?: string;
    value?: boolean;
    text?: string;
    correct: boolean;
    pointsEarned: number;
};
export type Attempt = {
    _id: string;
    quiz: string;
    user: string;
    course: string;
    attemptNumber: number;
    answers: GradedAnswer[];
    score: number;
    maxScore: number;
    submittedAt: Date;
};

// The only code that talks to the attempts collection.
export default function AttemptsDao() {
    // Save one graded submission with a fresh id.
    function createAttempt(attempt: Omit<Attempt, "_id" | "submittedAt">) {
        return model.create({ ...attempt, _id: uuidv4() });
    }
    // How many times this user has submitted this quiz (used for the attempt limit).
    function countAttempts(quizId: string, userId: string) {
        return model.countDocuments({ quiz: quizId, user: userId });
    }
    // The user's most recent attempt: sort by attemptNumber, biggest first, and take one.
    function findLatestAttempt(quizId: string, userId: string) {
        return model.findOne({ quiz: quizId, user: userId }).sort({ attemptNumber: -1 }).lean<Attempt>();
    }
    // For the Quiz List: the user's latest attempt at EACH quiz in a course, in one database call.
    // An aggregation is a pipeline of steps that MongoDB runs in order:
    //   $match   keep only this user's attempts in this course
    //   $sort    newest attempt first
    //   $group   one group per quiz, keeping the first (= newest) attempt of each
    //   $replaceRoot / $project   return that attempt itself, without the answers (the list only needs scores)
    function findLatestAttemptsForCourse(courseId: string, userId: string) {
        return model.aggregate<Omit<Attempt, "answers">>([
            { $match: { course: courseId, user: userId } },
            { $sort: { attemptNumber: -1 } },
            { $group: { _id: "$quiz", attempt: { $first: "$$ROOT" } } },
            { $replaceRoot: { newRoot: "$attempt" } },
            { $project: { answers: 0 } },
        ]);
    }
    // Clean-up when a quiz, a course, or a user is deleted.
    function deleteAttemptsForQuiz(quizId: string) {
        return model.deleteMany({ quiz: quizId });
    }
    function deleteAttemptsForCourse(courseId: string) {
        return model.deleteMany({ course: courseId });
    }
    function deleteAttemptsForUser(userId: string) {
        return model.deleteMany({ user: userId });
    }
    return {
        createAttempt,
        countAttempts,
        findLatestAttempt,
        findLatestAttemptsForCourse,
        deleteAttemptsForQuiz,
        deleteAttemptsForCourse,
        deleteAttemptsForUser,
    };
}
