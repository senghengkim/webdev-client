"use client";

import { useState } from "react";
import axios from "axios";
import * as client from "./client";

// Lab 6 (§6.2.2): ask Express whether Mongoose is connected to the database in DATABASE_CONNECTION_STRING.
export default function Connection() {
    const [status, setStatus] = useState<client.ConnectionStatus | null>(null);
    const [error, setError] = useState<string | null>(null);

    const readStatus = async () => {
        try {
            setStatus(await client.fetchConnectionStatus());
            setError(null);
        } catch (e) {
            setStatus(null);
            setError(axios.isAxiosError(e) ? e.message : String(e));
        }
    };

    return (
        <div id="wd-lab6-connection" className="mb-8 max-w-2xl">
            <h3 className="text-xl font-semibold">MongoDB connection</h3>
            <p className="my-2 text-sm text-neutral-600">
                Express reads <code>DATABASE_CONNECTION_STRING</code> from its environment. This checks the
                server&apos;s database connection status.
            </p>
            <button
                type="button"
                id="wd-lab6-read-status"
                className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                onClick={readStatus}
            >
                Read connection status
            </button>
            {status && (
                <pre id="wd-lab6-status" className="mt-3 rounded bg-neutral-100 p-3 text-sm">
                    {JSON.stringify(status, null, 2)}
                </pre>
            )}
            {!status && !error && <p className="mt-3 text-sm text-neutral-500">Click to read the connection status.</p>}
            {error && <p className="mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}
        </div>
    );
}
