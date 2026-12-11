import axios from "axios";
import type { User } from "./AccountContext";

const axiosWithCredentials = axios.create({ withCredentials: true });

// Kambaz calls its own site ("/api/..."), and next.config.ts forwards those requests to the Express
// server. To the browser the session cookie is then first-party, so Safari and Chrome keep it.
const HTTP_SERVER = "";
const USERS_API = `${HTTP_SERVER}/api/users`;

export const signin = async (credentials: {
    username: string;
    password: string;
}): Promise<User | null> => {
    const response = await axiosWithCredentials.post(`${USERS_API}/signin`, credentials);
    return response.data;
};

export const signup = async (user: Partial<User> & {
    username: string;
    password: string;
}): Promise<User> => {
    const response = await axiosWithCredentials.post(`${USERS_API}/signup`, user);
    return response.data;
};

export const updateUser = async (user: Partial<User> & { _id: string }): Promise<User> => {
    const response = await axiosWithCredentials.put(`${USERS_API}/${user._id}`, user);
    return response.data;
};

export const profile = async (): Promise<User | null> => {
    const response = await axiosWithCredentials.get(`${USERS_API}/profile`);
    return response.data;
};

export const signout = async () => {
    const response = await axiosWithCredentials.post(`${USERS_API}/signout`);
    return response.data;
};

// §6.2.6: the admin Users screen. Every call sends the session cookie, because
// the server only lets faculty or admins create, edit or delete other users.
export const findAllUsers = async (): Promise<User[]> => {
    const response = await axiosWithCredentials.get(USERS_API);
    return response.data;
};

// GET /api/users?role=FACULTY: axios builds (and URL-encodes) the query string from params.
export const findUsersByRole = async (role: string): Promise<User[]> => {
    const response = await axiosWithCredentials.get(USERS_API, { params: { role } });
    return response.data;
};

// GET /api/users?name=thor: matches first or last name, ignoring case.
export const findUsersByPartialName = async (name: string): Promise<User[]> => {
    const response = await axiosWithCredentials.get(USERS_API, { params: { name } });
    return response.data;
};

export const findUserById = async (id: string): Promise<User> => {
    const response = await axiosWithCredentials.get(`${USERS_API}/${id}`);
    return response.data;
};

export const createUser = async (user: Partial<User>): Promise<User> => {
    const response = await axiosWithCredentials.post(USERS_API, user);
    return response.data;
};

export const deleteUser = async (userId: string) => {
    const response = await axiosWithCredentials.delete(`${USERS_API}/${userId}`);
    return response.data;
};
