import mongoose from "mongoose";
import schema from "./schema";

// The model is what the DAO calls: find, create, updateOne, deleteOne on the modules collection.
const model = mongoose.model("ModuleModel", schema);

export default model;
