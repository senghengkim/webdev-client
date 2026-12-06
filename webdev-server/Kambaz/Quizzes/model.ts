import mongoose from "mongoose";
import schema from "./schema";

// The model turns the schema into something you can query: QuizModel.find(), .create(), .updateOne()...
// "QuizModel" is the name other schemas use in `ref` (attempts point at quizzes with ref: "QuizModel").
const model = mongoose.model("QuizModel", schema);

export default model;
