"use client";

import { useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import type { User } from "../../../account/users/page";
import PeopleDetails from "./Details";

// Shared table: draws whatever users the parent passes. The admin Users page passes
// everyone; the course People page will pass only that course's users (§6.4.3.5).
export default function PeopleTable({
    users = [],
    fetchUsers,
}: {
    users?: User[];
    fetchUsers?: () => void;
}) {
    const [showDetails, setShowDetails] = useState(false);
    const [showUserId, setShowUserId] = useState<string | null>(null);
    return (
        <div id="wd-people-table" className="overflow-x-auto">
            {showDetails && (
                <PeopleDetails
                    uid={showUserId}
                    onClose={() => {
                        setShowDetails(false);
                        fetchUsers?.(); // reload the list so edits and deletes show up
                    }}
                />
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
                </tr>
                </thead>
                <tbody>
                {users.map((user) => (
                    <tr key={user._id} className="odd:bg-neutral-50">
                        <td className="wd-full-name p-2 text-nowrap">
                            <span
                                onClick={() => {
                                    setShowDetails(true);
                                    setShowUserId(user._id);
                                }}
                                className="cursor-pointer"
                            >
                                <FaUserCircle className="me-2 inline align-middle text-3xl text-neutral-500" />
                                <span className="wd-first-name">{user.firstName}</span>{" "}
                                <span className="wd-last-name">{user.lastName}</span>
                            </span>
                        </td>
                        <td className="wd-login-id p-2">{user.loginId}</td>
                        <td className="wd-section p-2">{user.section}</td>
                        <td className="wd-role p-2">{user.role}</td>
                        <td className="wd-last-activity p-2">{user.lastActivity?.slice(0, 10)}</td>
                        <td className="wd-total-activity p-2">{user.totalActivity}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
