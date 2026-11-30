"use client";

import { create } from "zustand";

// Express owns the assignment data now; this store is only a client cache of what the server returned.
export type Assignment = {
    _id: string;
    title: string;
    course: string;
    description: string;
    points: number;
    due: string;
    available: string;
    availableUntil: string;
};

export type AssignmentDraft = Omit<Assignment, "_id">;

type AssignmentsStore = {
    assignments: Assignment[];
    setAssignments: (assignments: Assignment[]) => void;
    addAssignment: (assignment: Assignment) => void;
    updateAssignment: (assignment: Assignment) => void;
    deleteAssignment: (assignmentId: string) => void;
};

export const useAssignmentsStore = create<AssignmentsStore>((set) => ({
    assignments: [],
    setAssignments: (assignments) => set({ assignments }),
    addAssignment: (assignment) =>
        set((state) => ({
            assignments: [...state.assignments, assignment],
        })),
    updateAssignment: (assignment) =>
        set((state) => ({
            assignments: state.assignments.map((current) =>
                current._id === assignment._id ? assignment : current,
            ),
        })),
    deleteAssignment: (assignmentId) =>
        set((state) => ({
            assignments: state.assignments.filter(
                (assignment) => assignment._id !== assignmentId,
            ),
        })),
}));
