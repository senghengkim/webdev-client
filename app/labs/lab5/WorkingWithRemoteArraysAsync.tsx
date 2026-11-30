"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { FaPencilAlt, FaPlusCircle, FaTrash } from "react-icons/fa";
import { TiDelete } from "react-icons/ti";
import * as client from "./client";

type EditableTodo = client.Todo & { editing?: boolean };

const errorMessageFrom = (error: unknown) =>
    axios.isAxiosError(error)
        ? (error.response?.data?.message ?? error.message)
        : String(error);

export default function WorkingWithRemoteArraysAsynchronously() {
    const [todos, setTodos] = useState<EditableTodo[]>([]);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const fetchTodos = async () => {
        setTodos(await client.fetchTodos());
    };
    const removeTodo = async (todo: EditableTodo) => {
        setTodos(await client.removeTodo(todo));
    };
    const createNewTodo = async () => {
        setTodos(await client.createNewTodo());
    };
    const postNewTodo = async () => {
        const newTodo = await client.postNewTodo({
            title: "New Posted Todo",
            completed: false,
        });
        setTodos([...todos, newTodo]);
    };
    const deleteTodo = async (todo: EditableTodo) => {
        try {
            await client.deleteTodo(todo);
            setTodos(todos.filter((t) => t.id !== todo.id));
        } catch (error) {
            setErrorMessage(errorMessageFrom(error));
        }
    };
    const editTodo = (todo: EditableTodo) => {
        setTodos(todos.map((t) => (t.id === todo.id ? { ...todo, editing: true } : t)));
    };
    const updateTodo = async (todo: EditableTodo) => {
        try {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { editing, ...serverTodo } = todo;
            await client.updateTodo(serverTodo);
            setTodos(todos.map((t) => (t.id === todo.id ? todo : t)));
        } catch (error) {
            setErrorMessage(errorMessageFrom(error));
        }
    };

    useEffect(() => {
        fetchTodos();
    }, []);

    return (
        <div id="wd-asynchronous-arrays">
            <h3>Working with Arrays Asynchronously</h3>
            {errorMessage && (
                <p id="wd-todo-error-message" className="rounded bg-red-100 px-3 py-2 text-red-800">
                    {errorMessage}
                </p>
            )}
            <h4 className="flex items-center gap-2">
                Todos
                <FaPlusCircle
                    onClick={createNewTodo}
                    id="wd-create-todo"
                    title="Create todo (GET /create)"
                    className="cursor-pointer text-2xl text-green-600"
                />
                <FaPlusCircle
                    onClick={postNewTodo}
                    id="wd-post-todo"
                    title="Post todo (HTTP POST)"
                    className="cursor-pointer text-2xl text-blue-600"
                />
            </h4>
            <ul id="wd-todos" className="flex flex-col gap-1">
                {todos.map((todo) => (
                    <li key={todo.id} className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={todo.completed}
                            onChange={(e) => updateTodo({ ...todo, completed: e.target.checked })}
                        />
                        {todo.editing ? (
                            <input
                                className="rounded border border-gray-300 px-2 py-0.5"
                                value={todo.title}
                                autoFocus
                                onChange={(e) =>
                                    setTodos(
                                        todos.map((t) =>
                                            t.id === todo.id ? { ...todo, title: e.target.value } : t
                                        )
                                    )
                                }
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        updateTodo({ ...todo, editing: false });
                                    }
                                }}
                            />
                        ) : (
                            <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
                        )}
                        <span className="ml-auto flex items-center gap-2">
                            <FaPencilAlt
                                onClick={() => editTodo(todo)}
                                id="wd-edit-todo"
                                title="Edit title"
                                className="cursor-pointer text-blue-600"
                            />
                            <TiDelete
                                onClick={() => deleteTodo(todo)}
                                id="wd-delete-todo"
                                title="Delete (HTTP DELETE)"
                                className="cursor-pointer text-2xl text-red-600"
                            />
                            <FaTrash
                                onClick={() => removeTodo(todo)}
                                id="wd-remove-todo"
                                title="Remove (GET /delete)"
                                className="cursor-pointer text-red-600"
                            />
                        </span>
                    </li>
                ))}
            </ul>
            <hr />
        </div>
    );
}
