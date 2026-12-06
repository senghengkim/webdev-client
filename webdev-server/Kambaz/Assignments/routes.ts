import type { Express, Request, Response } from "express";
import AssignmentsDao, { type Assignment } from "./dao";
import requireRole, { FACULTY_ROLES } from "../requireRole";

// Assignments now come from MongoDB. Same URLs as Chapter 5; each handler awaits the model.
export default function AssignmentRoutes(app: Express) {
    const dao = AssignmentsDao();
    // Only signed-in faculty (and admins) may change course content: 401 signed out, 403 students.
    const facultyOnly = requireRole(...FACULTY_ROLES);

    // GET /api/courses/:courseId/assignments: this course's assignments.
    const findAssignmentsForCourse = async (req: Request<{ courseId: string }>, res: Response) => {
        const assignments = await dao.findAssignmentsForCourse(req.params.courseId);
        res.json(assignments);
    };
    // POST /api/courses/:courseId/assignments: the course comes from the path, not the body.
    const createAssignmentForCourse = async (
        req: Request<{ courseId: string }, any, Partial<Assignment>>,
        res: Response
    ) => {
        const assignment = { ...req.body, course: req.params.courseId };
        const newAssignment = await dao.createAssignment(assignment);
        res.json(newAssignment);
    };
    // PUT /api/assignments/:assignmentId: apply the edits, then send back the saved assignment.
    const updateAssignment = async (
        req: Request<{ assignmentId: string }, any, Partial<Assignment>>,
        res: Response
    ) => {
        const { assignmentId } = req.params;
        // The id in the path decides which assignment changes; never try to rewrite _id itself.
        const { _id, ...assignmentUpdates } = req.body;
        const status = await dao.updateAssignment(assignmentId, assignmentUpdates);
        if (status.matchedCount === 0) {
            res.status(404).json({ message: `Assignment ${assignmentId} not found` });
            return;
        }
        // The editor puts the response into its Zustand cache, so return the assignment, not the status.
        res.json(await dao.findAssignmentById(assignmentId));
    };
    // DELETE /api/assignments/:assignmentId: 404 if there was nothing to delete.
    const deleteAssignment = async (req: Request<{ assignmentId: string }>, res: Response) => {
        const { assignmentId } = req.params;
        const status = await dao.deleteAssignment(assignmentId);
        if (status.deletedCount === 0) {
            res.status(404).json({ message: `Assignment ${assignmentId} not found` });
            return;
        }
        res.json(status);
    };

    app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
    app.post("/api/courses/:courseId/assignments", facultyOnly, createAssignmentForCourse);
    app.put("/api/assignments/:assignmentId", facultyOnly, updateAssignment);
    app.delete("/api/assignments/:assignmentId", facultyOnly, deleteAssignment);
}
