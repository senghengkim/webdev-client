import type { User } from "../AccountContext";

// The roles an admin can pick. The Users filter and People Details both use this list,
// so the two dropdowns always match. (The filter adds its own "All Roles" option on top.)
export const ROLE_OPTIONS: { value: User["role"]; label: string }[] = [
    { value: "STUDENT", label: "Students" },
    { value: "TA", label: "Assistants" },
    { value: "FACULTY", label: "Faculty" },
    { value: "ADMIN", label: "Administrators" },
];
