import type { Express, Request, Response } from "express";
import type { Database } from "../Database";
import ModulesDao, { type Module } from "./dao";

export default function ModuleRoutes(app: Express, db: Database) {
    const dao = ModulesDao(db);

    const findModulesForCourse = (req: Request<{ courseId: string }>, res: Response) => {
        const { courseId } = req.params;
        res.json(dao.findModulesForCourse(courseId));
    };
    const createModuleForCourse = (
        req: Request<{ courseId: string }, any, Partial<Module>>,
        res: Response
    ) => {
        const { courseId } = req.params;
        const module = { ...req.body, course: courseId };
        const newModule = dao.createModule(module);
        res.json(newModule);
    };
    const deleteModule = (req: Request<{ moduleId: string }>, res: Response) => {
        const { moduleId } = req.params;
        dao.deleteModule(moduleId);
        res.sendStatus(200);
    };
    const updateModule = (
        req: Request<{ moduleId: string }, any, Partial<Module>>,
        res: Response
    ) => {
        const { moduleId } = req.params;
        const status = dao.updateModule(moduleId, req.body);
        if (!status) {
            res.status(404).json({ message: `Module ${moduleId} not found` });
            return;
        }
        res.json(status);
    };

    app.get("/api/courses/:courseId/modules", findModulesForCourse);
    app.post("/api/courses/:courseId/modules", createModuleForCourse);
    app.put("/api/modules/:moduleId", updateModule);
    app.delete("/api/modules/:moduleId", deleteModule);
}
