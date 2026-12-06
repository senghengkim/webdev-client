"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { FaPlus } from "react-icons/fa";
import PeopleTable from "../../courses/[cid]/people/Table";
import * as client from "../client";
import { ROLE_OPTIONS } from "./roles";

// What the Users screen and People Details read from GET /api/users (no password: the schema hides it).
export type User = {
    _id: string;
    firstName: string;
    lastName: string;
    username: string;
    email?: string;
    role: string;
    loginId?: string;
    section?: string;
    lastActivity?: string;
    totalActivity?: string;
};

const messageFrom = (e: unknown) =>
    axios.isAxiosError(e) ? (e.response?.data?.message ?? e.message) : String(e);

// Admin-only screen (the link shows only for ADMIN): lists, filters and creates users in MongoDB.
export default function Users() {
    const [users, setUsers] = useState<User[]>([]);
    const [role, setRole] = useState("");
    const [name, setName] = useState("");
    const [error, setError] = useState<string | null>(null);

    // Every request goes through here so a server error shows on screen instead of crashing.
    const load = async (request: () => Promise<User[]>) => {
        try {
            setUsers(await request());
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };
    const fetchUsers = () => load(client.findAllUsers);

    // Load every user once when the page opens.
    useEffect(() => {
        let ignore = false;
        client
            .findAllUsers()
            .then((all) => {
                if (!ignore) setUsers(all);
            })
            .catch((e) => {
                if (!ignore) setError(messageFrom(e));
            });
        return () => {
            ignore = true;
        };
    }, []);

    // The two filters are independent: picking a role clears the name box, and typing a name resets the role.
    const filterUsersByRole = async (next: string) => {
        setRole(next);
        setName("");
        await (next ? load(() => client.findUsersByRole(next)) : fetchUsers());
    };
    const filterUsersByName = async (next: string) => {
        setName(next);
        setRole("");
        await (next ? load(() => client.findUsersByPartialName(next)) : fetchUsers());
    };

    const createUser = async () => {
        try {
            const user = await client.createUser({
                firstName: "New",
                lastName: `User ${users.length + 1}`,
                username: `newuser${Date.now()}`,
                password: "password123",
                section: "S101",
                role: "STUDENT",
            });
            setUsers([...users, user]);
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };

    return (
        <div id="wd-account-users">
            <button
                onClick={() => void createUser()}
                type="button"
                className="wd-add-people float-end rounded bg-red-600 px-3 py-1.5 text-sm text-white"
            >
                <FaPlus className="me-2 inline" />
                Users
            </button>
            <h3 className="mb-3 text-2xl font-semibold">Users</h3>
            {error && (
                <p id="wd-users-error" className="mb-2 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
                    {error}
                </p>
            )}
            <input
                onChange={(e) => void filterUsersByName(e.target.value)}
                value={name}
                placeholder="Search people"
                aria-label="Search people by name"
                className="wd-filter-by-name me-2 mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1"
            />
            <select
                onChange={(e) => void filterUsersByRole(e.target.value)}
                value={role}
                aria-label="Filter by role"
                className="wd-select-role mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1"
            >
                <option value="">All Roles</option>
                {ROLE_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>
                        {label}
                    </option>
                ))}
            </select>
            <PeopleTable users={users} fetchUsers={() => void fetchUsers()} />
        </div>
    );
}
