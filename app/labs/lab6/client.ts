import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const TODOS_API = `${HTTP_SERVER}/api/lab6/todos`;
const USERS_API = `${HTTP_SERVER}/api/users`;

// GET /api/lab6/status: whether Express is connected to MongoDB, and to which database.
export type ConnectionStatus = { mongo: boolean; database: string; note?: string };
export const fetchConnectionStatus = async (): Promise<ConnectionStatus> => {
    const { data } = await axios.get(`${HTTP_SERVER}/api/lab6/status`);
    return data;
};

// The users collection, through the Kambaz /api/users routes (no passwords are ever returned).
export type LabUser = {
    _id: string;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
};
export const findAllUsers = async (): Promise<LabUser[]> => {
    const { data } = await axios.get(USERS_API);
    return data;
};
export const findUsersByRole = async (role: string): Promise<LabUser[]> => {
    const { data } = await axios.get(USERS_API, { params: { role } });
    return data;
};
export const findUsersByPartialName = async (name: string): Promise<LabUser[]> => {
    const { data } = await axios.get(USERS_API, { params: { name } });
    return data;
};
export const findUserById = async (userId: string): Promise<LabUser> => {
    const { data } = await axios.get(`${USERS_API}/${userId}`);
    return data;
};

export type Todo = { _id: string; title: string; completed: boolean };

export const findAllTodos = async (): Promise<Todo[]> => {
    const { data } = await axios.get(TODOS_API);
    return data;
};

export const findCompletedTodos = async (): Promise<Todo[]> => {
    const { data } = await axios.get(TODOS_API, { params: { completed: true } });
    return data;
};

export const findTodoById = async (todoId: string): Promise<Todo> => {
    const { data } = await axios.get(`${TODOS_API}/${todoId}`);
    return data;
};

export const createTodo = async (todo: { title: string; completed?: boolean }): Promise<Todo> => {
    const { data } = await axios.post(TODOS_API, todo);
    return data;
};

export const updateTodo = async (todo: Todo): Promise<Todo> => {
    const { data } = await axios.put(`${TODOS_API}/${todo._id}`, todo);
    return data;
};

export const deleteTodo = async (todoId: string) => {
    const { data } = await axios.delete(`${TODOS_API}/${todoId}`);
    return data;
};
