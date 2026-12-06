import type { Express } from "express";
import TodoRoutes from "./Todos/routes";

// Lab 6: Mongoose CRUD exercises.
export default function Lab6(app: Express) {
    TodoRoutes(app);
}
