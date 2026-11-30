"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signin() {
    const [credentials, setCredentials] = useState({
        username: "",
        password: "",
    });
    const [error, setError] = useState<string | null>(null);
    const { setCurrentUser } = useAccountContext();
    const router = useRouter();

    const signin = async () => {
        try {
            const user = await client.signin(credentials);
            if (!user) return;
            setCurrentUser(user);
            router.push("/dashboard");
        } catch (e) {
            setError(
                axios.isAxiosError(e)
                    ? (e.response?.data?.message ?? e.message)
                    : String(e),
            );
        }
    };

    return (
        <div id="wd-signin-screen">
            <h3>Sign in</h3>
            {error && (
                <p id="wd-signin-error" className="rounded bg-red-100 px-3 py-2 text-red-800">
                    {error}
                </p>
            )}
            <input
                placeholder="username"
                id="wd-username"
                value={credentials.username}
                onChange={(e) =>
                    setCredentials({ ...credentials, username: e.target.value })
                }
            />
            <input
                placeholder="password"
                type="password"
                id="wd-password"
                value={credentials.password}
                onChange={(e) =>
                    setCredentials({ ...credentials, password: e.target.value })
                }
            />
            <button type="button" onClick={signin} id="wd-signin-btn">
                Sign in
            </button>
            <Link href="/account/signup" id="wd-signup-link">
                Sign up
            </Link>
        </div>
    );
}
