"use client";

import { useState } from "react";
import axios from "axios";
import * as client from "./client";

const messageFrom = (e: unknown) =>
    axios.isAxiosError(e) ? (e.response?.data?.message ?? e.message) : String(e);

// Lab 6: create, read, update and delete todos stored in MongoDB through the Express server.
export default function Todos() {
    const [todos, setTodos] = useState<client.Todo[]>([]);
    const [title, setTitle] = useState("New todo");
    const [status, setStatus] = useState("Click Find all to load the todos.");
    const [error, setError] = useState<string | null>(null);

    // Run a request, show its result line, and show any server error instead of crashing.
    const run = async (action: () => Promise<string>) => {
        try {
            setStatus(await action());
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };

    const findAll = () =>
        run(async () => {
            const all = await client.findAllTodos();
            setTodos(all);
            return `Retrieved ${all.length} todos`;
        });
    const findCompleted = () =>
        run(async () => {
            const done = await client.findCompletedTodos();
            setTodos(done);
            return `Retrieved ${done.length} completed todos`;
        });
    const create = () =>
        run(async () => {
            const created = await client.createTodo({ title, completed: false });
            setTodos([...todos, created]);
            return `Created "${created.title}"`;
        });
    const findById = (todoId: string) =>
        run(async () => {
            const todo = await client.findTodoById(todoId);
            return `By id ${todo._id}: "${todo.title}" (${todo.completed ? "completed" : "not completed"})`;
        });
    const toggleCompleted = (todo: client.Todo) =>
        run(async () => {
            const saved = await client.updateTodo({ ...todo, completed: !todo.completed });
            setTodos(todos.map((t) => (t._id === saved._id ? saved : t)));
            return `Updated "${saved.title}"`;
        });
    const remove = (todo: client.Todo) =>
        run(async () => {
            await client.deleteTodo(todo._id);
            setTodos(todos.filter((t) => t._id !== todo._id));
            return `Deleted "${todo.title}"`;
        });

    return (
        <div id="wd-lab6-todos" className="max-w-2xl">
            <h3 className="text-xl font-semibold">Lab 6 todos (Mongoose CRUD)</h3>
            <div className="my-3 flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    id="wd-lab6-find-all"
                    className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                    onClick={findAll}
                >
                    Find all
                </button>
                <button
                    type="button"
                    id="wd-lab6-find-completed"
                    className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                    onClick={findCompleted}
                >
                    Find completed
                </button>
                <input
                    id="wd-lab6-new-title"
                    aria-label="New todo title"
                    className="min-w-0 flex-1 rounded border border-neutral-300 px-3 py-1.5"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
                <button
                    type="button"
                    id="wd-lab6-create"
                    className="rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
                    onClick={create}
                >
                    Create
                </button>
            </div>
            {error && (
                <p id="wd-lab6-error" className="rounded bg-red-100 px-3 py-2 text-red-800">
                    {error}
                </p>
            )}
            <p id="wd-lab6-status" className="text-sm text-neutral-600">
                {status}
            </p>
            <ul id="wd-lab6-todo-list" className="m-0 list-none divide-y divide-neutral-200 rounded border border-neutral-200 p-0">
                {todos.map((todo) => (
                    <li key={todo._id} className="flex items-center gap-3 px-3 py-2">
                        <input
                            type="checkbox"
                            aria-label={`Mark "${todo.title}" completed`}
                            checked={todo.completed}
                            onChange={() => toggleCompleted(todo)}
                        />
                        <span className={`flex-1 ${todo.completed ? "text-neutral-500 line-through" : ""}`}>
                            {todo.title}
                        </span>
                        <button
                            type="button"
                            className="rounded border border-neutral-300 px-2 py-1 text-sm"
                            onClick={() => findById(todo._id)}
                        >
                            By id
                        </button>
                        <button
                            type="button"
                            className="rounded bg-red-600 px-2 py-1 text-sm text-white"
                            onClick={() => remove(todo)}
                        >
                            Delete
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
