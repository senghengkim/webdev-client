"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { FaCheck, FaUserCircle } from "react-icons/fa";
import { FaPencil } from "react-icons/fa6";
import { IoCloseSharp } from "react-icons/io5";
import * as client from "../../../account/client";
import type { User } from "../../../account/users/page";
import type { User as AccountUser } from "../../../account/AccountContext";
import { ROLE_OPTIONS } from "../../../account/users/roles";
import useRole from "../../../account/useRole";

const messageFrom = (e: unknown) =>
    axios.isAxiosError(e) ? (e.response?.data?.message ?? e.message) : String(e);

// Side panel for one user: loads them by primary key, lets an admin rename or delete them.
export default function PeopleDetails({
    uid,
    onClose,
}: {
    uid: string | null;
    onClose: () => void;
}) {
    const [user, setUser] = useState<Partial<User>>({});
    const [name, setName] = useState("");
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // What's in the email box and role dropdown while editing (user holds what's saved).
    const [email, setEmail] = useState("");
    const [role, setRole] = useState<AccountUser["role"]>("STUDENT");
    // Only an admin can change a role; others edit name and email only.
    const { isAdmin } = useRole();
    // Lets saveUser ask the browser whether the email box holds a valid address.
    const emailRef = useRef<HTMLInputElement>(null);

    // GET /api/users/:uid whenever uid changes (clicking another name while the panel is open).
    useEffect(() => {
        if (!uid) return;
        let ignore = false;
        client
            .findUserById(uid)
            .then((next) => {
                if (ignore) return;
                setUser(next ?? {});
                setName(`${next?.firstName ?? ""} ${next?.lastName ?? ""}`.trim());
                // Start the edit boxes at this user's saved values, so saving never blanks them.
                setEmail(next?.email ?? "");
                setRole((next?.role as AccountUser["role"]) ?? "STUDENT");
                setEditing(false);
                setError(null);
            })
            .catch((e) => {
                if (!ignore) setError(messageFrom(e));
            });
        return () => {
            ignore = true;
        };
    }, [uid]);

    if (!uid) return null;

    // PUT /api/users/:uid with the new name, email and role.
    const saveUser = async () => {
        // type="email" is only checked on a form submit; we save on Enter, so ask the browser ourselves.
        if (emailRef.current && !emailRef.current.checkValidity()) {
            setError("Enter a valid email address, like name@example.com.");
            return;
        }
        const [firstName, ...rest] = name.trim().split(" ");
        const lastName = rest.join(" ") || user.lastName;
        const trimmedEmail = email.trim();
        try {
            await client.updateUser({ _id: uid, firstName, lastName, email: trimmedEmail, role });
            setUser({ ...user, firstName, lastName, email: trimmedEmail, role });
            setEditing(false);
            onClose();
        } catch (e) {
            setError(messageFrom(e));
        }
    };

    // DELETE /api/users/:uid, then close so the table reloads without that row.
    const removeUser = async () => {
        try {
            await client.deleteUser(uid);
            onClose();
        } catch (e) {
            setError(messageFrom(e));
        }
    };

    return (
        <div className="wd-people-details fixed top-0 end-0 bottom-0 z-20 w-full max-w-sm overflow-y-auto bg-white p-4 shadow-lg">
            <button onClick={onClose} type="button" aria-label="Close" className="wd-close-details absolute end-2 top-2">
                <IoCloseSharp className="text-3xl" />
            </button>
            <div className="mt-2 text-center">
                <FaUserCircle className="inline text-6xl text-neutral-500" />
            </div>
            <hr className="my-3" />
            {error && (
                <p className="wd-details-error mb-2 rounded bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>
            )}
            <div className="mb-2 text-lg text-red-700">
                {!editing && (
                    <FaPencil
                        onClick={() => setEditing(true)}
                        aria-label="Edit user"
                        className="wd-edit float-end mt-2 cursor-pointer text-base"
                    />
                )}
                {editing && (
                    <FaCheck
                        onClick={() => void saveUser()}
                        aria-label="Save user"
                        className="wd-save float-end mt-2 cursor-pointer text-base"
                    />
                )}
                {!editing && (
                    <div onClick={() => setEditing(true)} className="wd-name cursor-pointer">
                        {user.firstName} {user.lastName}
                    </div>
                )}
                {editing && (
                    <input
                        autoFocus
                        aria-label="Full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") void saveUser();
                        }}
                        className="wd-edit-name w-3/4 rounded border border-neutral-300 px-2 py-1 text-base text-black"
                    />
                )}
            </div>
            {/* Email: text normally, an email box while editing (Enter saves, like the name). */}
            <b>Email:</b>{" "}
            {!editing && <span className="wd-email">{user.email}</span>}
            {editing && (
                <input
                    ref={emailRef}
                    type="email"
                    aria-label="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") void saveUser();
                    }}
                    className="wd-edit-email mb-1 w-3/4 rounded border border-neutral-300 px-2 py-1"
                />
            )}
            <br />
            {/* Role: text normally, the same choices as the Users filter while editing (minus "All Roles"). */}
            <b>Roles:</b>{" "}
            {!(editing && isAdmin) && <span className="wd-roles">{user.role}</span>}
            {editing && isAdmin && (
                <select
                    aria-label="Role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as AccountUser["role"])}
                    className="wd-edit-role mb-1 w-1/2 rounded border border-neutral-300 px-2 py-1"
                >
                    {ROLE_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </select>
            )}
            <br />
            <b>Login ID:</b> <span className="wd-login-id">{user.loginId}</span>
            <br />
            <b>Section:</b> <span className="wd-section">{user.section}</span>
            <br />
            <b>Total Activity:</b> <span className="wd-total-activity">{user.totalActivity}</span>
            <hr className="my-3" />
            <button
                onClick={() => void removeUser()}
                type="button"
                className="wd-delete float-end rounded bg-red-600 px-3 py-1 text-sm text-white"
            >
                Delete
            </button>
            <button
                onClick={onClose}
                type="button"
                className="wd-cancel float-end me-2 rounded bg-neutral-200 px-3 py-1 text-sm"
            >
                Cancel
            </button>
        </div>
    );
}
