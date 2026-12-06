import type { Database } from "../Database";
import model from "./model";

export type Enrollment = Database["enrollments"][number];

// Enrollments now live in MongoDB, so the DAO no longer needs the in-memory db.
// Every function returns a promise: routes must await it.
export default function EnrollmentsDao() {
    // The Dashboard uses these to decide whether each card shows Enroll or Unenroll.
    function findAllEnrollments() {
        return model.find();
    }
    function findEnrollmentsForUser(userId: string) {
        return model.find({ user: userId });
    }
    // populate("course") swaps each enrollment's course id for the course document.
    // filter(Boolean) skips an enrollment whose course no longer exists (populate gives null).
    async function findCoursesForUser(userId: string) {
        const enrollments = await model.find({ user: userId }).populate("course");
        return enrollments.map((enrollment) => enrollment.course).filter(Boolean);
    }
    // The mirror image: this course's enrollments, each user id swapped for the user document.
    // The users schema has password select: false, so populated users come without passwords.
    async function findUsersForCourse(courseId: string) {
        const enrollments = await model.find({ course: courseId }).populate("user");
        return enrollments.map((enrollment) => enrollment.user).filter(Boolean);
    }
    // _id "userId-courseId" is unique per pair. Seed enrollments have ids like "1", so look the
    // pair up first: enrolling twice returns the existing enrollment instead of a duplicate.
    async function enrollUserInCourse(userId: string, courseId: string) {
        const existing = await model.findOne({ user: userId, course: courseId });
        if (existing) return existing;
        return model.create({
            _id: `${userId}-${courseId}`,
            user: userId,
            course: courseId,
            enrollmentDate: new Date(),
        });
    }
    // True if this user is enrolled in this course (quizzes are only for a course's students).
    async function isUserEnrolled(userId: string, courseId: string) {
        return (await model.exists({ user: userId, course: courseId })) !== null;
    }
    function unenrollUserFromCourse(userId: string, courseId: string) {
        return model.deleteOne({ user: userId, course: courseId });
    }
    // When a course is deleted, so no enrollment points at a course that is gone.
    function unenrollAllUsersFromCourse(courseId: string) {
        return model.deleteMany({ course: courseId });
    }
    // When a user is deleted, so no enrollment points at a user that is gone.
    function unenrollUserFromAllCourses(userId: string) {
        return model.deleteMany({ user: userId });
    }
    return {
        findAllEnrollments,
        findEnrollmentsForUser,
        findCoursesForUser,
        findUsersForCourse,
        enrollUserInCourse,
        isUserEnrolled,
        unenrollUserFromCourse,
        unenrollAllUsersFromCourse,
        unenrollUserFromAllCourses,
    };
}
