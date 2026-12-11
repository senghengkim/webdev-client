import axios from "axios";
import type { User } from "../account/AccountContext";

// People never includes passwords, so the client works with this shape.
export type Person = Omit<User, "password">;

// Faculty checks run against the session on the server, so send the cookie.
const axiosWithCredentials = axios.create({ withCredentials: true });
// Kambaz calls its own site ("/api/..."), and next.config.ts forwards those requests to the Express
// server. To the browser the session cookie is then first-party, so Safari and Chrome keep it.
const HTTP_SERVER = "";
const USERS_API = `${HTTP_SERVER}/api/users`;
const COURSES_API = `${HTTP_SERVER}/api/courses`;

export const findUsersForCourse = async (courseId: string): Promise<Person[]> => {
    const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/users`);
    return data;
};

export const createUser = async (user: Omit<Person, "_id">): Promise<Person> => {
    const { data } = await axiosWithCredentials.post(USERS_API, user);
    return data;
};

export const updateUser = async (user: Person): Promise<Person> => {
    const { data } = await axiosWithCredentials.put(`${USERS_API}/${user._id}`, user);
    return data;
};

export const deleteUser = async (userId: string) => {
    const { data } = await axiosWithCredentials.delete(`${USERS_API}/${userId}`);
    return data;
};
