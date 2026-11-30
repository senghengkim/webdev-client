"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

const buttonClass =
    "inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white no-underline hover:bg-blue-700";
const dangerButtonClass =
    "inline-block rounded bg-red-600 px-3 py-1.5 text-sm text-white no-underline hover:bg-red-700";
const inputClass = "rounded border border-gray-300 px-2 py-1";

export default function WorkingWithRemoteArrays() {
    const API = `${HTTP_SERVER}/lab5/todos`;
    const [todo, setTodo] = useState({
        id: "1",
        title: "NodeJS Assignment",
        description: "Create a NodeJS server with ExpressJS",
        completed: false,
    });
    return (
        <div id="wd-working-with-arrays">
            <h3>Working with Arrays</h3>

            <h4>Retrieving Arrays</h4>
            <a id="wd-retrieve-todos" className={buttonClass} href={API}>
                Get Todos
            </a>
            <hr />

            <h4>Retrieving an Item from an Array by ID</h4>
            <div className="flex items-center gap-2">
                <input
                    id="wd-todo-id"
                    className={`${inputClass} w-20`}
                    value={todo.id}
                    onChange={(e) => setTodo({ ...todo, id: e.target.value })}
                />
                <a id="wd-retrieve-todo-by-id" className={buttonClass} href={`${API}/${todo.id}`}>
                    Get Todo by ID
                </a>
            </div>
            <hr />

            <h4>Filtering Array Items</h4>
            <a id="wd-retrieve-completed-todos" className={buttonClass} href={`${API}?completed=true`}>
                Get Completed Todos
            </a>
            <hr />

            <h4>Creating new Items in an Array</h4>
            <a id="wd-create-todo" className={buttonClass} href={`${API}/create`}>
                Create Todo
            </a>
            <hr />

            <h4>Removing from an Array</h4>
            <a id="wd-remove-todo" className={dangerButtonClass} href={`${API}/${todo.id}/delete`}>
                Remove Todo with ID = {todo.id}
            </a>
            <hr />

            <h4>Updating an Item in an Array</h4>
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <input
                        className={`${inputClass} w-20`}
                        value={todo.id}
                        onChange={(e) => setTodo({ ...todo, id: e.target.value })}
                    />
                    <input
                        id="wd-todo-title"
                        className={inputClass}
                        value={todo.title}
                        onChange={(e) => setTodo({ ...todo, title: e.target.value })}
                    />
                    <a
                        id="wd-update-todo-title"
                        className={buttonClass}
                        href={`${API}/${todo.id}/title/${encodeURIComponent(todo.title)}`}
                    >
                        Update Todo
                    </a>
                </div>
                <div className="flex items-center gap-2">
                    <input
                        id="wd-todo-description"
                        className={`${inputClass} w-96`}
                        value={todo.description}
                        onChange={(e) => setTodo({ ...todo, description: e.target.value })}
                    />
                    <a
                        id="wd-update-todo-description"
                        className={buttonClass}
                        href={`${API}/${todo.id}/description/${encodeURIComponent(todo.description)}`}
                    >
                        Describe Todo ID = {todo.id}
                    </a>
                </div>
                <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1">
                        <input
                            id="wd-todo-completed"
                            type="checkbox"
                            checked={todo.completed}
                            onChange={(e) => setTodo({ ...todo, completed: e.target.checked })}
                        />
                        Completed
                    </label>
                    <a
                        id="wd-update-todo-completed"
                        className={buttonClass}
                        href={`${API}/${todo.id}/completed/${todo.completed}`}
                    >
                        Complete Todo ID = {todo.id}
                    </a>
                </div>
            </div>
            <hr />
        </div>
    );
}
