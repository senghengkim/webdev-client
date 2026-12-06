"use client";

import { useAccountContext } from "./AccountContext";

// One place for "what can the signed-in user do?" so screens don't repeat role checks.
// This only hides or shows UI; the server's requireRole is what actually enforces access.
export default function useRole() {
    const { currentUser } = useAccountContext();
    const role = currentUser?.role;
    return {
        currentUser,
        isSignedIn: !!currentUser,
        isFaculty: role === "FACULTY" || role === "ADMIN",
        // Only admins may change anyone's role (the server ignores role changes from others).
        isAdmin: role === "ADMIN",
        isStudent: role === "STUDENT",
    };
}
