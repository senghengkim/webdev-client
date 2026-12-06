import { v4 as uuidv4 } from "uuid";
import model from "./model";

export type Todo = { _id: string; title: string; completed: boolean };

// Every CRUD letter for the todos collection. Each function returns a promise.
export default function TodosDao() {
    const findAllTodos = () => model.find();
    const findTodosByCompleted = (completed: boolean) => model.find({ completed });
    const findTodoById = (todoId: string) => model.findById(todoId);
    const createTodo = (todo: Partial<Todo>) => model.create({ ...todo, _id: uuidv4() });
    const updateTodo = (todoId: string, todo: Partial<Todo>) =>
        model.updateOne({ _id: todoId }, { $set: todo });
    const deleteTodo = (todoId: string) => model.deleteOne({ _id: todoId });
    return { findAllTodos, findTodosByCompleted, findTodoById, createTodo, updateTodo, deleteTodo };
}
