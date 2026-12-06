"use client";

import type { ReactNode } from "react";
import useRole from "./useRole";

// Renders its children only for faculty (and admins). Wrap edit controls in it, e.g.
//   <FacultyOnly><button>+ Module</button></FacultyOnly>
// Works inside Server Components too (like the course Home page), since this is a Client Component.
// It only hides UI; the server's requireRole is what actually blocks students.
export default function FacultyOnly({ children }: { children: ReactNode }) {
    const { isFaculty } = useRole();
    return isFaculty ? <>{children}</> : null;
}
