import mongoose from "mongoose";

// Same one-to-many shape as modules: each assignment is its own document,
// and `course` is the foreign key to the course it belongs to.
const assignmentSchema = new mongoose.Schema(
    {
        _id: String,
        title: String,
        course: String,
        description: String,
        points: Number,
        // Dates stay "YYYY-MM-DD" strings: that is what <input type="date"> reads and writes,
        // and how the seeded documents are already stored, so nothing needs converting.
        due: String,
        available: String,
        availableUntil: String,
    },
    { collection: "assignments" }
);

export default assignmentSchema;
