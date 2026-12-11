import axios from "axios";
import type { Course } from "../store/coursesStore";
import type { CourseModule } from "../store/modulesStore";
import type { Assignment, AssignmentDraft } from "../store/assignmentsStore";

const axiosWithCredentials = axios.create({ withCredentials: true });
// Kambaz calls its own site ("/api/..."), and next.config.ts forwards those requests to the Express
// server. To the browser the session cookie is then first-party, so Safari and Chrome keep it.
const HTTP_SERVER = "";
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const USERS_API = `${HTTP_SERVER}/api/users`;
const MODULES_API = `${HTTP_SERVER}/api/modules`;
const ASSIGNMENTS_API = `${HTTP_SERVER}/api/assignments`;

export const fetchAllCourses = async (): Promise<Course[]> => {
    const { data } = await axios.get(COURSES_API);
    return data;
};

// GET /api/courses/:courseId: one course straight from MongoDB.
export const findCourseById = async (courseId: string): Promise<Course> => {
    const { data } = await axios.get(`${COURSES_API}/${courseId}`);
    return data;
};

export const findMyCourses = async (): Promise<Course[]> => {
    const { data } = await axiosWithCredentials.get(`${USERS_API}/current/courses`);
    return data;
};

export const createCourse = async (course: Partial<Course>): Promise<Course> => {
    const { data } = await axiosWithCredentials.post(`${USERS_API}/current/courses`, course);
    return data;
};

// Edit and delete are faculty-only on the server, so send the session cookie.
export const deleteCourse = async (courseId: string) => {
    const { data } = await axiosWithCredentials.delete(`${COURSES_API}/${courseId}`);
    return data;
};

export const updateCourse = async (course: Course): Promise<Course> => {
    const { data } = await axiosWithCredentials.put(`${COURSES_API}/${course._id}`, course);
    return data;
};

export const findModulesForCourse = async (courseId: string): Promise<CourseModule[]> => {
    const response = await axios.get(`${COURSES_API}/${courseId}/modules`);
    return response.data;
};

// Creating, editing and deleting modules and assignments is faculty-only on the server, which reads
// the role from the session. So these writes send the session cookie (axiosWithCredentials);
// with plain axios the cookie stays behind and the server answers 401 "Sign in first."
export const createModuleForCourse = async (
    courseId: string,
    module: Partial<CourseModule>,
): Promise<CourseModule> => {
    const response = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/modules`, module);
    return response.data;
};

export const deleteModule = async (moduleId: string) => {
    const response = await axiosWithCredentials.delete(`${MODULES_API}/${moduleId}`);
    return response.data;
};

export const updateModule = async (module: CourseModule): Promise<CourseModule> => {
    // `editing` is UI-only state; keep it off the server.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { editing, ...serverModule } = module;
    const { data } = await axiosWithCredentials.put(`${MODULES_API}/${module._id}`, serverModule);
    return data;
};

export const findAssignmentsForCourse = async (courseId: string): Promise<Assignment[]> => {
    const { data } = await axios.get(`${COURSES_API}/${courseId}/assignments`);
    return data;
};

export const createAssignmentForCourse = async (
    courseId: string,
    assignment: AssignmentDraft,
): Promise<Assignment> => {
    const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/assignments`, assignment);
    return data;
};

export const updateAssignment = async (assignment: Assignment): Promise<Assignment> => {
    const { data } = await axiosWithCredentials.put(`${ASSIGNMENTS_API}/${assignment._id}`, assignment);
    return data;
};

export const deleteAssignment = async (assignmentId: string) => {
    const { data } = await axiosWithCredentials.delete(`${ASSIGNMENTS_API}/${assignmentId}`);
    return data;
};
