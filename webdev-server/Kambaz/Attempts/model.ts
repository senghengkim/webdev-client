import mongoose from "mongoose";
import schema from "./schema";

// Queries on the "attempts" collection. Creating the model also builds the unique index in MongoDB.
const model = mongoose.model("AttemptModel", schema);

export default model;
