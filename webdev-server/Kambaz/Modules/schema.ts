import mongoose from "mongoose";

// A lesson lives inside its module, so it has no collection of its own.
const lessonSchema = new mongoose.Schema({
    _id: String,
    name: String,
    description: String,
    module: String,
});

// Each module is its own document; `course` is the foreign key to the course it belongs to.
const moduleSchema = new mongoose.Schema(
    {
        _id: String,
        name: String,
        description: String,
        course: String,
        // Listed so Mongoose keeps lessons on create/update (strict mode drops unknown fields).
        lessons: [lessonSchema],
    },
    { collection: "modules" }
);

export default moduleSchema;
