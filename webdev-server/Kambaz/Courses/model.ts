import mongoose from "mongoose";
import schema from "./schema";

// "CourseModel" is the name other schemas will use to point at courses (enrollments, in §6.4.3).
const model = mongoose.model("CourseModel", schema);
export default model;
