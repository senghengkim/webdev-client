import type { Express, Request, Response } from "express";
import ModulesDao, { type Module } from "./dao";
import requireRole, { FACULTY_ROLES } from "../requireRole";

// Modules now come from MongoDB. The URLs are the same as Chapter 5; only where the documents live changed.
export default function ModuleRoutes(app: Express) {
    const dao = ModulesDao();
    // Only signed-in faculty (and admins) may change course content: 401 signed out, 403 students.
    const facultyOnly = requireRole(...FACULTY_ROLES);

    // GET /api/courses/:courseId/modules: this course's modules.
    const findModulesForCourse = async (req: Request<{ courseId: string }>, res: Response) => {
        const modules = await dao.findModulesForCourse(req.params.courseId);
        res.json(modules);
    };
    // POST /api/courses/:courseId/modules: the course comes from the path, not the body.
    const createModuleForCourse = async (
        req: Request<{ courseId: string }, any, Partial<Module>>,
        res: Response
    ) => {
        const module = { ...req.body, course: req.params.courseId };
        const newModule = await dao.createModule(module);
        res.json(newModule);
    };
    // DELETE /api/modules/:moduleId: 404 if there was nothing to delete.
    const deleteModule = async (req: Request<{ moduleId: string }>, res: Response) => {
        const { moduleId } = req.params;
        const status = await dao.deleteModule(moduleId);
        if (status.deletedCount === 0) {
            res.status(404).json({ message: `Module ${moduleId} not found` });
            return;
        }
        res.json(status);
    };
    // PUT /api/modules/:moduleId: apply the edits, then send back the saved module.
    const updateModule = async (
        req: Request<{ moduleId: string }, any, Partial<Module>>,
        res: Response
    ) => {
        const { moduleId } = req.params;
        // The id in the path decides which module changes; never try to rewrite _id itself.
        const { _id, ...moduleUpdates } = req.body;
        const status = await dao.updateModule(moduleId, moduleUpdates);
        if (status.matchedCount === 0) {
            res.status(404).json({ message: `Module ${moduleId} not found` });
            return;
        }
        // The Modules page puts the response into its Zustand cache, so return the module, not the status.
        res.json(await dao.findModuleById(moduleId));
    };

    app.get("/api/courses/:courseId/modules", findModulesForCourse);
    app.post("/api/courses/:courseId/modules", facultyOnly, createModuleForCourse);
    app.delete("/api/modules/:moduleId", facultyOnly, deleteModule);
    app.put("/api/modules/:moduleId", facultyOnly, updateModule);
}
