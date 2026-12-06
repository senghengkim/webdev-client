import mongoose from "mongoose";

// Describes what a document in the "users" collection looks like.
// MongoDB itself doesn't enforce this; Mongoose checks it whenever we write through the model.
const userSchema = new mongoose.Schema(
    {
        _id: String, // keep the string ids from the JSON files so enrollments still match
        username: { type: String, required: true, unique: true },
        password: { type: String, required: true, select: false }, // left out of find results
        firstName: String,
        email: String,
        lastName: String,
        dob: Date,
        role: {
            type: String,
            enum: ["STUDENT", "FACULTY", "ADMIN", "USER", "TA"],
            default: "USER",
        },
        loginId: String,
        section: String,
        lastActivity: Date,
        totalActivity: String,
    },
    { collection: "users" } // use the "users" collection imported in Compass
);

export default userSchema;
