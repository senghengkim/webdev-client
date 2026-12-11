import axios from "axios";
import type { Enrollment } from "../store/enrollmentsStore";

// Send the session cookie so "current" resolves to the signed-in user on the server.
const axiosWithCredentials = axios.create({ withCredentials: true });
// Kambaz calls its own site ("/api/..."), and next.config.ts forwards those requests to the Express
// server. To the browser the session cookie is then first-party, so Safari and Chrome keep it.
const HTTP_SERVER = "";
const USERS_API = `${HTTP_SERVER}/api/users`;
const ENROLLMENTS_API = `${HTTP_SERVER}/api/enrollments`;

export const fetchAllEnrollments = async (): Promise<Enrollment[]> => {
    const { data } = await axiosWithCredentials.get(ENROLLMENTS_API);
    return data;
};

export const findMyEnrollments = async (): Promise<Enrollment[]> => {
    const { data } = await axiosWithCredentials.get(`${USERS_API}/current/enrollments`);
    return data;
};

export const enrollIntoCourse = async (userId: string, courseId: string): Promise<Enrollment> => {
    const { data } = await axiosWithCredentials.post(`${USERS_API}/${userId}/courses/${courseId}`);
    return data;
};

export const unenrollFromCourse = async (userId: string, courseId: string) => {
    const { data } = await axiosWithCredentials.delete(`${USERS_API}/${userId}/courses/${courseId}`);
    return data;
};
