import mongoose from "mongoose";

// The mapping collection: one document per (user, course) pair turns the many-to-many
// relation into two one-to-many relations. Neither users nor courses store the other's ids.
const enrollmentSchema = new mongoose.Schema(
    {
        _id: String,
        // `ref` stores only the id; it tells populate() which model to load the full document from.
        course: { type: String, ref: "CourseModel" },
        user: { type: String, ref: "UserModel" },
        grade: Number,
        letterGrade: String,
        enrollmentDate: Date,
        status: {
            type: String,
            enum: ["ENROLLED", "DROPPED", "COMPLETED"],
            default: "ENROLLED",
        },
    },
    { collection: "enrollments" }
);

export default enrollmentSchema;
