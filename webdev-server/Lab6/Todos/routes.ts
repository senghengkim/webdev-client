import type { Express, Request, Response } from "express";
import TodosDao, { type Todo } from "./dao";

type TodoParams = { todoId: string };

export default function TodoRoutes(app: Express) {
    const dao = TodosDao();

    // GET /api/lab6/todos            -> every todo
    // GET /api/lab6/todos?completed=true -> only completed ones (false for the rest)
    const findTodos = async (req: Request, res: Response) => {
        const { completed } = req.query;
        if (completed === "true" || completed === "false") {
            res.json(await dao.findTodosByCompleted(completed === "true"));
            return;
        }
        res.json(await dao.findAllTodos());
    };

    const findTodoById = async (req: Request<TodoParams>, res: Response) => {
        const todo = await dao.findTodoById(req.params.todoId);
        if (!todo) {
            res.status(404).json({ message: `Todo ${req.params.todoId} not found` });
            return;
        }
        res.json(todo);
    };

    const createTodo = async (req: Request<{}, any, Partial<Todo>>, res: Response) => {
        try {
            res.json(await dao.createTodo(req.body));
        } catch (e: any) {
            // The schema requires a title; report that as bad input, not a server crash.
            res.status(400).json({ message: e.message });
        }
    };

    const updateTodo = async (req: Request<TodoParams, any, Partial<Todo>>, res: Response) => {
        const { todoId } = req.params;
        const { _id, ...updates } = req.body; // never let a body change the id
        const result = await dao.updateTodo(todoId, updates);
        if (result.matchedCount === 0) {
            res.status(404).json({ message: `Todo ${todoId} not found` });
            return;
        }
        res.json(await dao.findTodoById(todoId));
    };

    const deleteTodo = async (req: Request<TodoParams>, res: Response) => {
        const result = await dao.deleteTodo(req.params.todoId);
        if (result.deletedCount === 0) {
            res.status(404).json({ message: `Todo ${req.params.todoId} not found` });
            return;
        }
        res.sendStatus(200);
    };

    // The book's demos call /api/lab6/todos; the a6 checker also asks for /lab6/todos.
    // Same handlers under both prefixes.
    for (const base of ["/api/lab6/todos", "/lab6/todos"]) {
        app.get(base, findTodos);
        app.get(`${base}/:todoId`, findTodoById);
        app.post(base, createTodo);
        app.put(`${base}/:todoId`, updateTodo);
        app.delete(`${base}/:todoId`, deleteTodo);
    }
}
