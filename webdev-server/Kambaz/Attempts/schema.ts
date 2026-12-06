import mongoose from "mongoose";

// One graded answer inside an attempt. `_id: false` because answers are identified by `question`.
// Only the field that matches the question type is set: choice (multiple choice), value (true/false),
// or text (fill in the blank). `correct` and `pointsEarned` are filled in by the server's grader.
const answerSchema = new mongoose.Schema(
    {
        question: String, // the question's _id
        choice: String, // MULTIPLE_CHOICE: the chosen choice's _id
        value: Boolean, // TRUE_FALSE: true or false
        text: String, // FILL_IN_BLANK: what the student typed
        correct: Boolean,
        pointsEarned: Number,
    },
    { _id: false }
);

// One document per submission: student X's 2nd attempt at quiz Y. Keeping every attempt (instead of
// overwriting one) is what lets us count attempts and show "when they took it" and the last answers.
const attemptSchema = new mongoose.Schema(
    {
        _id: String,
        quiz: { type: String, ref: "QuizModel", required: true },
        // Always the signed-in user from the session, never taken from the request body or URL.
        user: { type: String, ref: "UserModel", required: true },
        // Copied from the quiz so the Quiz List can load "my scores in this course" in one query.
        course: { type: String, ref: "CourseModel", required: true },
        attemptNumber: { type: Number, required: true }, // 1, 2, 3...
        answers: { type: [answerSchema], default: () => [] },
        score: Number,
        maxScore: Number, // the quiz's points when it was submitted
        submittedAt: { type: Date, default: Date.now },
    },
    { collection: "attempts" }
);

// A unique index: MongoDB itself refuses a second "attempt 2 of quiz Y by user X". If a student
// double-clicks Submit, both requests compute the same attemptNumber and only one can be saved.
attemptSchema.index({ quiz: 1, user: 1, attemptNumber: 1 }, { unique: true });

export default attemptSchema;
