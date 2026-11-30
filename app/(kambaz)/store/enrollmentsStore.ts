"use client";

import { create } from "zustand";

// Express owns enrollments now; this store is a client cache of what the server returned.
export type Enrollment = {
    _id: string;
    user: string;
    course: string;
};

type EnrollmentsStore = {
    enrollments: Enrollment[];
    setEnrollments: (enrollments: Enrollment[]) => void;
    addEnrollment: (enrollment: Enrollment) => void;
    // Local-only enroll for people who exist only in the browser (People > Add Person).
    enroll: (userId: string, courseId: string) => void;
    unenroll: (userId: string, courseId: string) => void;
};

export const useEnrollmentsStore = create<EnrollmentsStore>((set) => ({
    enrollments: [],
    setEnrollments: (enrollments) => set({ enrollments }),
    addEnrollment: (enrollment) =>
        set((state) =>
            state.enrollments.some((e) => e._id === enrollment._id)
                ? state
                : { enrollments: [...state.enrollments, enrollment] },
        ),
    enroll: (userId, courseId) =>
        set((state) => {
            if (state.enrollments.some((e) => e.user === userId && e.course === courseId)) {
                return state;
            }
            return {
                enrollments: [
                    ...state.enrollments,
                    { _id: crypto.randomUUID(), user: userId, course: courseId },
                ],
            };
        }),
    unenroll: (userId, courseId) =>
        set((state) => ({
            enrollments: state.enrollments.filter(
                (e) => e.user !== userId || e.course !== courseId,
            ),
        })),
}));
