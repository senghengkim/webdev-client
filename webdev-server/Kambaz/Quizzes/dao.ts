import { v4 as uuidv4 } from "uuid";
import model from "./model";

// TypeScript shapes of what the schema stores (used by routes.ts and grade.ts).
export type Choice = { _id: string; text: string; correct: boolean };
export type Question = {
    _id: string;
    type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
    title: string;
    points: number;
    question: string;
    choices: Choice[];
    correctAnswer: boolean;
    possibleAnswers: string[];
    caseInsensitive: boolean;
};
export type Quiz = {
    _id: string;
    course: string;
    title: string;
    description: string;
    quizType: "GRADED_QUIZ" | "PRACTICE_QUIZ" | "GRADED_SURVEY" | "UNGRADED_SURVEY";
    points: number;
    assignmentGroup: "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";
    shuffleAnswers: boolean;
    timeLimit: number;
    multipleAttempts: boolean;
    howManyAttempts: number;
    showCorrectAnswers: "IMMEDIATELY" | "AFTER_LAST_ATTEMPT" | "AFTER_DUE_DATE" | "NEVER";
    accessCode: string;
    oneQuestionAtATime: boolean;
    webcamRequired: boolean;
    lockQuestionsAfterAnswering: boolean;
    dueDate?: Date | string;
    availableDate?: Date | string;
    untilDate?: Date | string;
    published: boolean;
    questions: Question[];
};

// Total points of a quiz = the sum of its questions' points.
export const sumPoints = (questions: Partial<Question>[] = []) =>
    questions.reduce((total, q) => total + (Number(q.points) || 0), 0);

// The DAO ("data access object") is the only code that talks to the quizzes collection.
// Routes call these functions and never touch the model directly, same as Modules and Assignments.
// .lean() returns plain JavaScript objects instead of Mongoose documents, which makes it easy for the
// routes to remove fields (like the answer key) before sending a quiz to a student.
export default function QuizzesDao() {
    // Every quiz in one course: like SELECT * FROM quizzes WHERE course = ?
    function findQuizzesForCourse(courseId: string) {
        return model.find({ course: courseId }).lean<Quiz[]>();
    }
    // One quiz by primary key, or null.
    function findQuizById(quizId: string) {
        return model.findById(quizId).lean<Quiz>();
    }
    // A new quiz with a fresh id. Every field not given gets the schema's default
    // ("Unnamed Quiz", GRADED_QUIZ, 20 minutes, unpublished, no questions...).
    function createQuiz(courseId: string, quiz: Partial<Quiz> = {}) {
        const { _id, course, points, ...fields } = quiz; // the server decides these three
        return model.create({
            ...fields,
            _id: uuidv4(),
            course: courseId,
            points: sumPoints(fields.questions),
        });
    }
    // Change only the fields sent ($set). When the questions change, recompute the total points so it
    // always matches. runValidators makes MongoDB updates obey the schema (enums, min values) too.
    function updateQuiz(quizId: string, quizUpdates: Partial<Quiz>) {
        const updates: Partial<Quiz> = { ...quizUpdates };
        if (updates.questions) updates.points = sumPoints(updates.questions);
        return model.updateOne({ _id: quizId }, { $set: updates }, { runValidators: true });
    }
    // A copy of an existing quiz in a course (the same course or another one). The copy gets new ids
    // for itself, its questions and their choices, so nothing is shared with the original, and it
    // starts unpublished. In the same course its title gets " (copy)" so the two can be told apart.
    function copyQuiz(original: Quiz, courseId: string) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { _id, course, points, published, __v, questions = [], ...fields } = original as Quiz & { __v?: number };
        const copiedQuestions = questions.map(({ _id: _questionId, choices = [], ...question }) => ({
            ...question,
            choices: choices.map(({ _id: _choiceId, ...choice }) => choice), // no _id -> the schema makes a new one
        }));
        return createQuiz(courseId, {
            ...fields,
            title: original.course === courseId ? `${original.title} (copy)` : original.title,
            published: false,
            questions: copiedQuestions as Question[],
        });
    }
    // Resolves to { deletedCount }.
    function deleteQuiz(quizId: string) {
        return model.deleteOne({ _id: quizId });
    }
    // Used when a whole course is deleted, so its quizzes don't stay behind.
    function deleteQuizzesForCourse(courseId: string) {
        return model.deleteMany({ course: courseId });
    }
    return {
        findQuizzesForCourse,
        findQuizById,
        createQuiz,
        updateQuiz,
        copyQuiz,
        deleteQuiz,
        deleteQuizzesForCourse,
    };
}
