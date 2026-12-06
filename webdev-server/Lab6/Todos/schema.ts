import mongoose from "mongoose";

// A todo document in the "todos" collection.
const todoSchema = new mongoose.Schema(
    {
        _id: String, // string ids, like the Kambaz collections
        title: { type: String, required: true },
        completed: { type: Boolean, default: false },
    },
    { collection: "todos" }
);

export default todoSchema;
