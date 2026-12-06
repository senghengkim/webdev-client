"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import * as client from "./client";

const ROLES = [
    { value: "", label: "All Roles" },
    { value: "STUDENT", label: "Students" },
    { value: "TA", label: "Assistants" },
    { value: "FACULTY", label: "Faculty" },
    { value: "ADMIN", label: "Administrators" },
];

const messageFrom = (e: unknown) =>
    axios.isAxiosError(e) ? (e.response?.data?.message ?? e.message) : String(e);

// Lab 6 (§6.2.6): query the users collection through Express:
// find all, filter by role (?role=), search by part of a name (?name=), and find one by id.
export default function Users() {
    const [users, setUsers] = useState<client.LabUser[]>([]);
    const [role, setRole] = useState("");
    const [name, setName] = useState("");
    const [selected, setSelected] = useState<client.LabUser | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = async (request: () => Promise<client.LabUser[]>) => {
        try {
            setUsers(await request());
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };

    // Start with every user, the same as "All Roles".
    useEffect(() => {
        client
            .findAllUsers()
            .then(setUsers)
            .catch((e) => setError(messageFrom(e)));
    }, []);

    const filterByRole = (value: string) => {
        setRole(value);
        setName("");
        load(() => (value ? client.findUsersByRole(value) : client.findAllUsers()));
    };
    const searchByName = (value: string) => {
        setName(value);
        setRole("");
        load(() => (value ? client.findUsersByPartialName(value) : client.findAllUsers()));
    };
    const showDetails = async (userId: string) => {
        try {
            setSelected(await client.findUserById(userId));
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };

    return (
        <div id="wd-lab6-users" className="mb-8 max-w-3xl">
            <h3 className="text-xl font-semibold">Users</h3>
            <div className="my-3 flex flex-wrap items-center gap-2">
                <select
                    id="wd-lab6-role-filter"
                    aria-label="Filter by role"
                    className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
                    value={role}
                    onChange={(e) => filterByRole(e.target.value)}
                >
                    {ROLES.map((r) => (
                        <option key={r.value} value={r.value}>
                            {r.label}
                        </option>
                    ))}
                </select>
                <input
                    id="wd-lab6-name-filter"
                    aria-label="Search by name"
                    placeholder="Search by first or last name"
                    className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
                    value={name}
                    onChange={(e) => searchByName(e.target.value)}
                />
            </div>
            {error && <p className="mb-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}
            {selected && (
                <div id="wd-lab6-user-details" className="mb-3 rounded border border-neutral-300 p-3 text-sm">
                    <div className="flex items-center justify-between">
                        <strong>
                            {selected.firstName} {selected.lastName}
                        </strong>
                        <button type="button" className="text-neutral-500" onClick={() => setSelected(null)}>
                            Close
                        </button>
                    </div>
                    <div>Username: {selected.username}</div>
                    <div>Role: {selected.role}</div>
                    <div>Email: {selected.email}</div>
                </div>
            )}
            <table className="w-full border-collapse text-left text-sm">
                <thead>
                <tr className="border-b border-neutral-300">
                    <th className="p-2">Name</th>
                    <th className="p-2">Role</th>
                    <th className="p-2">Email</th>
                </tr>
                </thead>
                <tbody>
                {users.map((user) => (
                    <tr key={user._id} className="odd:bg-neutral-50">
                        <td className="p-2">
                            {/* Click a name to load that one user by id. */}
                            <button
                                type="button"
                                className="text-blue-700 hover:underline"
                                onClick={() => showDetails(user._id)}
                            >
                                {user.firstName} {user.lastName}
                            </button>
                        </td>
                        <td className="p-2">{user.role}</td>
                        <td className="p-2">{user.email}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
