import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

// A schema describes the shape of ONE document: its fields, their types, and default values.
// Mongoose uses it to fill in defaults on create and to reject bad values (e.g. an unknown quizType).

// One answer option of a multiple-choice question. Lives inside its question.
const choiceSchema = new mongoose.Schema({
    _id: { type: String, default: () => uuidv4() },
    text: { type: String, default: "" },
    correct: { type: Boolean, default: false }, // exactly one choice should be true
});

// One question. Questions are embedded in their quiz (an array inside the quiz document) instead of
// having their own collection: a question belongs to exactly one quiz and is always loaded with it.
// Only the fields for the question's `type` matter; the others keep their defaults.
const questionSchema = new mongoose.Schema({
    // String ids like the rest of Kambaz. The client usually sends one; if not, Mongoose makes one.
    _id: { type: String, default: () => uuidv4() },
    type: {
        type: String,
        enum: ["MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_IN_BLANK"],
        default: "MULTIPLE_CHOICE",
    },
    title: { type: String, default: "New Question" },
    points: { type: Number, default: 1, min: 0 },
    question: { type: String, default: "" }, // HTML from the rich text editor
    // MULTIPLE_CHOICE
    choices: { type: [choiceSchema], default: () => [{ text: "", correct: true }, { text: "", correct: false }] },
    // TRUE_FALSE: the right answer
    correctAnswer: { type: Boolean, default: true },
    // FILL_IN_BLANK: every accepted answer, and whether "Paris" should match "paris"
    possibleAnswers: { type: [String], default: () => [""] },
    caseInsensitive: { type: Boolean, default: true },
});

// One quiz = one document in the "quizzes" collection.
const quizSchema = new mongoose.Schema(
    {
        _id: String, // set by the DAO with uuidv4()
        // Foreign key: which course this quiz belongs to (one course has many quizzes).
        course: { type: String, ref: "CourseModel", required: true },
        title: { type: String, default: "Unnamed Quiz" },
        description: { type: String, default: "" }, // HTML from the rich text editor
        quizType: {
            type: String,
            enum: ["GRADED_QUIZ", "PRACTICE_QUIZ", "GRADED_SURVEY", "UNGRADED_SURVEY"],
            default: "GRADED_QUIZ",
        },
        // Never typed by faculty: the DAO recomputes it as the sum of the questions' points.
        points: { type: Number, default: 0 },
        assignmentGroup: {
            type: String,
            enum: ["QUIZZES", "EXAMS", "ASSIGNMENTS", "PROJECT"],
            default: "QUIZZES",
        },
        shuffleAnswers: { type: Boolean, default: true },
        timeLimit: { type: Number, default: 20 }, // minutes; 0 = no limit
        multipleAttempts: { type: Boolean, default: false },
        howManyAttempts: { type: Number, default: 1, min: 1 }, // only used when multipleAttempts is true
        showCorrectAnswers: {
            type: String,
            enum: ["IMMEDIATELY", "AFTER_LAST_ATTEMPT", "AFTER_DUE_DATE", "NEVER"],
            default: "IMMEDIATELY",
        },
        accessCode: { type: String, default: "" }, // "" = no code needed; never sent to students
        oneQuestionAtATime: { type: Boolean, default: true },
        webcamRequired: { type: Boolean, default: false },
        lockQuestionsAfterAnswering: { type: Boolean, default: false },
        dueDate: Date,
        availableDate: Date, // students can't start before this
        untilDate: Date, // ...or after this
        published: { type: Boolean, default: false }, // students only ever see published quizzes
        questions: { type: [questionSchema], default: () => [] },
    },
    { collection: "quizzes" }
);

export default quizSchema;
