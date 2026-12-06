import mongoose from "mongoose";
import schema from "./schema";

// The model is how code reads and writes the "users" collection: find, create, updateOne, deleteOne...
const model = mongoose.model("UserModel", schema);

export default model;
