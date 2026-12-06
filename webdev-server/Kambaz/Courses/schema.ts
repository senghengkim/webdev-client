import mongoose from "mongoose";

// Describes one document in the "courses" collection (the same fields as courses.json).
const courseSchema = new mongoose.Schema(
    {
        // A string id like "RS101", not an ObjectId: modules and enrollments already point at courses by these strings.
        _id: String,
        name: String,
        number: String,
        credits: Number, // a number, so courses can be sorted or filtered numerically later
        description: String,
        image: String, // the picture CourseCard shows
        startDate: Date,
        endDate: Date,
        department: String,
        // Not in the book's schema, but every course in courses.json has it and the Dashboard sends it.
        // Without it here, Mongoose would silently drop "term" on create and update.
        term: String,
        // _id of the user who created the course. Faculty Dashboards list the courses they authored.
        // Seeded courses have none, so they belong to no faculty member until one is set.
        author: String,
    },
    { collection: "courses" }
);

export default courseSchema;
