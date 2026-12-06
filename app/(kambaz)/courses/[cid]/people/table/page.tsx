"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import { FaUserCircle } from "react-icons/fa";
import { emptyUser, useAccountContext, type User } from "../../../../account/AccountContext";
import * as usersClient from "../../../../users/client";
import type { Person } from "../../../../users/client";
import * as enrollmentsClient from "../../../../enrollments/client";
import useRole from "../../../../account/useRole";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { password: _omit, ...emptyPerson } = emptyUser;

const messageFrom = (e: unknown) =>
    axios.isAxiosError(e) ? (e.response?.data?.message ?? e.message) : String(e);

export default function PeopleTable() {
    const params = useParams();
    const cid = typeof params.cid === "string" ? params.cid : "";
    const { currentUser } = useAccountContext();
    const canManagePeople = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
    // Faculty add people as students; only an admin picks or changes a role.
    const { isAdmin } = useRole();
    const [people, setPeople] = useState<Person[]>([]);
    const [person, setPerson] = useState<Person>(emptyPerson);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const isEditing = person._id !== "";

    // The server returns everyone enrolled in this course.
    useEffect(() => {
        let ignore = false;
        usersClient
            .findUsersForCourse(cid)
            .then((list) => {
                if (!ignore) setPeople(list);
            })
            .catch((e) => {
                if (!ignore) setError(messageFrom(e));
            });
        return () => {
            ignore = true;
        };
    }, [cid]);

    const closeForm = () => {
        setPerson(emptyPerson);
        setShowForm(false);
    };

    const savePerson = async (event: { preventDefault: () => void }) => {
        event.preventDefault();
        if (!person.firstName.trim() || !person.lastName.trim()) return;
        try {
            if (isEditing) {
                const saved = await usersClient.updateUser(person);
                setPeople(people.map((p) => (p._id === saved._id ? saved : p)));
            } else {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { _id, ...newPerson } = person;
                const created = await usersClient.createUser(newPerson);
                await enrollmentsClient.enrollIntoCourse(created._id, cid);
                setPeople([...people, created]);
            }
            setError(null);
            closeForm();
        } catch (e) {
            setError(messageFrom(e));
        }
    };

    const editPerson = (p: Person) => {
        setPerson(p);
        setShowForm(true);
    };

    const unenrollPerson = async (userId: string) => {
        try {
            await enrollmentsClient.unenrollFromCourse(userId, cid);
            setPeople(people.filter((p) => p._id !== userId));
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };

    const deletePerson = async (p: Person) => {
        if (!window.confirm(`Delete ${p.firstName} ${p.lastName}? This removes them from every course.`)) {
            return;
        }
        try {
            await usersClient.deleteUser(p._id);
            setPeople(people.filter((current) => current._id !== p._id));
            setError(null);
        } catch (e) {
            setError(messageFrom(e));
        }
    };

    return (
        <div id="wd-people-table" className="overflow-x-auto">
            {error && (
                <p id="wd-people-error" className="mb-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
                    {error}
                </p>
            )}
            {canManagePeople && (
                <div className="mb-3 flex justify-end">
                    <button
                        type="button"
                        id="wd-add-person"
                        className="rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
                        onClick={() => (showForm ? closeForm() : setShowForm(true))}
                    >
                        {showForm ? "Cancel" : "Add Person"}
                    </button>
                </div>
            )}
            {canManagePeople && showForm && (
                <form onSubmit={savePerson} className="mb-4 grid max-w-3xl gap-2 sm:grid-cols-2">
                    <input
                        aria-label="First name"
                        placeholder="First name"
                        value={person.firstName}
                        onChange={(e) => setPerson({ ...person, firstName: e.target.value })}
                        className="rounded border border-neutral-300 px-3 py-1.5"
                        required
                    />
                    <input
                        aria-label="Last name"
                        placeholder="Last name"
                        value={person.lastName}
                        onChange={(e) => setPerson({ ...person, lastName: e.target.value })}
                        className="rounded border border-neutral-300 px-3 py-1.5"
                        required
                    />
                    <input
                        aria-label="Login ID"
                        placeholder="Login ID"
                        value={person.loginId}
                        onChange={(e) => setPerson({ ...person, loginId: e.target.value })}
                        className="rounded border border-neutral-300 px-3 py-1.5"
                    />
                    <input
                        aria-label="Section"
                        placeholder="Section"
                        value={person.section}
                        onChange={(e) => setPerson({ ...person, section: e.target.value })}
                        className="rounded border border-neutral-300 px-3 py-1.5"
                    />
                    <input
                        aria-label="Email"
                        type="email"
                        placeholder="Email"
                        value={person.email}
                        onChange={(e) => setPerson({ ...person, email: e.target.value })}
                        className="rounded border border-neutral-300 px-3 py-1.5"
                    />
                    {isAdmin && (
                        <select
                            aria-label="Role"
                            value={person.role}
                            onChange={(e) => setPerson({ ...person, role: e.target.value as User["role"] })}
                            className="rounded border border-neutral-300 px-3 py-1.5"
                        >
                            <option value="STUDENT">Student</option>
                            <option value="TA">Teaching assistant</option>
                            <option value="FACULTY">Faculty</option>
                            <option value="ADMIN">Admin</option>
                            <option value="USER">User</option>
                        </select>
                    )}
                    <button
                        type="submit"
                        id="wd-add-person-submit"
                        className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white sm:col-span-2"
                    >
                        {isEditing ? "Save Changes" : "Add Person to Course"}
                    </button>
                </form>
            )}
            <table className="w-full border-collapse text-left text-sm">
                <thead>
                <tr className="border-b border-neutral-300">
                    <th className="p-2">Name</th>
                    <th className="p-2">Login ID</th>
                    <th className="p-2">Section</th>
                    <th className="p-2">Role</th>
                    <th className="p-2">Last Activity</th>
                    <th className="p-2">Total Activity</th>
                    {canManagePeople && <th className="p-2">Actions</th>}
                </tr>
                </thead>
                <tbody>
                {people.map((user) => (
                    <tr key={user._id} className="odd:bg-neutral-50">
                        <td className="wd-full-name p-2 text-nowrap">
                            <FaUserCircle className="me-2 inline align-middle text-3xl text-neutral-500" />
                            <span className="wd-first-name">{user.firstName}</span>{" "}
                            <span className="wd-last-name">{user.lastName}</span>
                        </td>
                        <td className="wd-login-id p-2">{user.loginId}</td>
                        <td className="wd-section p-2">{user.section}</td>
                        <td className="wd-role p-2">{user.role}</td>
                        <td className="wd-last-activity p-2">{user.lastActivity}</td>
                        <td className="wd-total-activity p-2">{user.totalActivity}</td>
                        {canManagePeople && (
                            <td className="p-2 text-nowrap">
                                <button
                                    type="button"
                                    className="wd-edit-person me-1 rounded bg-yellow-400 px-2 py-1 text-xs font-medium"
                                    onClick={() => editPerson(user)}
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    className="wd-unenroll-person me-1 rounded bg-neutral-600 px-2 py-1 text-xs font-medium text-white"
                                    onClick={() => unenrollPerson(user._id)}
                                >
                                    Unenroll
                                </button>
                                {user._id !== currentUser?._id && (
                                    <button
                                        type="button"
                                        className="wd-delete-person rounded bg-red-600 px-2 py-1 text-xs font-medium text-white"
                                        onClick={() => deletePerson(user)}
                                    >
                                        Delete
                                    </button>
                                )}
                            </td>
                        )}
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
