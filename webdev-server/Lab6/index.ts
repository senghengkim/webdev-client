import type { Express, Request, Response } from "express";
import mongoose from "mongoose";
import TodoRoutes from "./Todos/routes";

// Lab 6: Mongoose CRUD exercises.
export default function Lab6(app: Express) {
    // GET /api/lab6/status: is Mongoose connected, and to which database?
    // Same shape as the book's demo: { mongo, database, note? }. Never includes the connection string.
    const status = (req: Request, res: Response) => {
        const configured = Boolean(process.env.DATABASE_CONNECTION_STRING);
        const connected = mongoose.connection.readyState === 1; // 1 = connected
        res.json({
            mongo: connected,
            database: connected ? mongoose.connection.name : "not connected",
            // Without the variable, index.ts falls back to the local database.
            ...(configured ? {} : { note: "DATABASE_CONNECTION_STRING is not set." }),
        });
    };
    // The book's demo calls /api/lab6/status; the a6 checker also asks for /lab6/status.
    app.get("/api/lab6/status", status);
    app.get("/lab6/status", status);

    TodoRoutes(app);
}
