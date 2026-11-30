"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function HelloRoute() {
    const [hello, setHello] = useState<{ message?: string }>({});
    useEffect(() => {
        client.fetchHello().then(setHello);
    }, []);
    return (
        <div id="wd-hello-route">
            <h3>Next.js Route Handlers</h3>
            <h4>GET /api/lab5/hello (Next.js Route Handler)</h4>
            <pre id="wd-hello-route-json" className="rounded bg-gray-100 p-2 text-sm">
                {JSON.stringify(hello, null, 2)}
            </pre>
            <p>
                Message: <b id="wd-hello-route-message">{hello.message}</b>
            </p>
        </div>
    );
}
