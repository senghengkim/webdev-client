"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function WorkingWithRemoteObjectsAsynchronously() {
    const [assignment, setAssignment] = useState<Partial<client.Assignment>>({});
    const fetchAssignment = async () => {
        setAssignment(await client.fetchAssignment());
    };
    const updateTitle = async () => {
        setAssignment(await client.updateTitle(assignment.title ?? ""));
    };
    useEffect(() => {
        fetchAssignment();
    }, []);
    return (
        <div id="wd-asynchronous-objects">
            <h3>Working with Objects Asynchronously</h3>
            <h4>Assignment</h4>
            <div className="flex items-center gap-2 mb-2">
                <input
                    id="wd-async-assignment-title"
                    className="rounded border border-gray-300 px-2 py-1"
                    value={assignment.title ?? ""}
                    onChange={(e) => setAssignment({ ...assignment, title: e.target.value })}
                />
                <button
                    type="button"
                    id="wd-async-update-title"
                    className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
                    onClick={updateTitle}
                >
                    Update Title
                </button>
            </div>
            <pre id="wd-async-assignment-json" className="rounded bg-gray-100 p-2 text-sm">
                {JSON.stringify(assignment, null, 2)}
            </pre>
            <hr />
        </div>
    );
}
