"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

const buttonClass =
    "inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white no-underline hover:bg-blue-700";
const inputClass = "rounded border border-gray-300 px-2 py-1";

export default function WorkingWithRemoteObjects() {
    const [assignment, setAssignment] = useState({
        id: 1,
        title: "NodeJS Assignment",
        description: "Create a NodeJS server with ExpressJS",
        due: "2021-10-10",
        completed: false,
        score: 0,
    });
    const [module, setModule] = useState({
        id: "M101",
        name: "Introduction to Express",
        description: "Routes, path and query parameters, and remote objects",
        course: "CS5610",
    });
    const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
    const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;
    return (
        <div id="wd-working-with-remote-objects">
            <h3>Working With Remote Objects</h3>

            <h4>Retrieving Objects</h4>
            <div className="flex flex-wrap gap-2">
                <a
                    id="wd-retrieve-assignments"
                    className={buttonClass}
                    href={`${HTTP_SERVER}/lab5/assignment`}
                >
                    Get Assignment
                </a>
                <a id="wd-retrieve-module" className={buttonClass} href={MODULE_API_URL}>
                    Get Module
                </a>
            </div>
            <hr />

            <h4>Retrieving Properties</h4>
            <div className="flex flex-wrap gap-2">
                <a
                    id="wd-retrieve-assignment-title"
                    className={buttonClass}
                    href={`${HTTP_SERVER}/lab5/assignment/title`}
                >
                    Get Title
                </a>
                <a
                    id="wd-retrieve-module-name"
                    className={buttonClass}
                    href={`${MODULE_API_URL}/name`}
                >
                    Get Module Name
                </a>
            </div>
            <hr />

            <h4>Modifying Properties</h4>
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <input
                        id="wd-assignment-title"
                        className={inputClass}
                        value={assignment.title}
                        onChange={(e) =>
                            setAssignment({ ...assignment, title: e.target.value })
                        }
                    />
                    <a
                        id="wd-update-assignment-title"
                        className={buttonClass}
                        href={`${ASSIGNMENT_API_URL}/title/${encodeURIComponent(assignment.title)}`}
                    >
                        Update Title
                    </a>
                </div>
                <div className="flex items-center gap-2">
                    <input
                        id="wd-assignment-score"
                        className={inputClass}
                        type="number"
                        value={assignment.score}
                        onChange={(e) =>
                            setAssignment({ ...assignment, score: parseInt(e.target.value) || 0 })
                        }
                    />
                    <a
                        id="wd-update-assignment-score"
                        className={buttonClass}
                        href={`${ASSIGNMENT_API_URL}/score/${assignment.score}`}
                    >
                        Update Score
                    </a>
                </div>
                <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1">
                        <input
                            id="wd-assignment-completed"
                            type="checkbox"
                            checked={assignment.completed}
                            onChange={(e) =>
                                setAssignment({ ...assignment, completed: e.target.checked })
                            }
                        />
                        Completed
                    </label>
                    <a
                        id="wd-update-assignment-completed"
                        className={buttonClass}
                        href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}
                    >
                        Update Completed
                    </a>
                </div>
                <div className="flex items-center gap-2">
                    <input
                        id="wd-module-name"
                        className={inputClass}
                        value={module.name}
                        onChange={(e) => setModule({ ...module, name: e.target.value })}
                    />
                    <a
                        id="wd-update-module-name"
                        className={buttonClass}
                        href={`${MODULE_API_URL}/name/${encodeURIComponent(module.name)}`}
                    >
                        Update Module Name
                    </a>
                </div>
                <div className="flex items-center gap-2">
                    <input
                        id="wd-module-description"
                        className={`${inputClass} w-96`}
                        value={module.description}
                        onChange={(e) =>
                            setModule({ ...module, description: e.target.value })
                        }
                    />
                    <a
                        id="wd-update-module-description"
                        className={buttonClass}
                        href={`${MODULE_API_URL}/description/${encodeURIComponent(module.description)}`}
                    >
                        Update Module Description
                    </a>
                </div>
            </div>
            <hr />
        </div>
    );
}
