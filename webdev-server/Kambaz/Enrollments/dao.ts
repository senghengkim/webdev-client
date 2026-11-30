import { v4 as uuidv4 } from "uuid";
import type { Database } from "../Database";

export type Enrollment = Database["enrollments"][number];

export default function EnrollmentsDao(db: Database) {
    function findAllEnrollments() {
        return db.enrollments;
    }
    function findEnrollmentsForUser(userId: string) {
        return db.enrollments.filter((enrollment) => enrollment.user === userId);
    }
    function findEnrollment(userId: string, courseId: string) {
        return db.enrollments.find(
            (enrollment) => enrollment.user === userId && enrollment.course === courseId
        );
    }
    // Idempotent: enrolling twice returns the existing enrollment instead of a duplicate.
    function enrollUserInCourse(userId: string, courseId: string) {
        const existing = findEnrollment(userId, courseId);
        if (existing) return existing;
        const enrollment = { _id: uuidv4(), user: userId, course: courseId };
        db.enrollments.push(enrollment);
        return enrollment;
    }
    function unenrollUserFromCourse(userId: string, courseId: string) {
        db.enrollments = db.enrollments.filter(
            (enrollment) => !(enrollment.user === userId && enrollment.course === courseId)
        );
    }
    return {
        findAllEnrollments,
        findEnrollmentsForUser,
        findEnrollment,
        enrollUserInCourse,
        unenrollUserFromCourse,
    };
}
