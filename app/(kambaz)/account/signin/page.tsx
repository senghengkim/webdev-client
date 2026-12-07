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

    // Runs when the form is submitted: clicking "Sign in" OR pressing Enter in either box.
    // preventDefault stops the browser's own form submit, which would reload the page.
    const signin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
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
        // A <form> gives us "Enter submits" for free: pressing Enter in a text box of a form clicks its
        // submit button. (It also lets password managers recognise the sign-in form.)
        <form id="wd-signin-screen" className="max-w-sm space-y-3" onSubmit={signin}>
            <h3 className="text-2xl font-semibold">Sign in</h3>
            {error && (
                <p id="wd-signin-error" className="rounded bg-red-100 px-3 py-2 text-red-800">
                    {error}
                </p>
            )}
            <input
                placeholder="username"
                id="wd-username"
                className="wd-username w-full rounded border border-neutral-300 px-3 py-2"
                value={credentials.username}
                onChange={(e) =>
                    setCredentials({ ...credentials, username: e.target.value })
                }
            />
            <input
                placeholder="password"
                type="password"
                id="wd-password"
                className="wd-password w-full rounded border border-neutral-300 px-3 py-2"
                value={credentials.password}
                onChange={(e) =>
                    setCredentials({ ...credentials, password: e.target.value })
                }
            />
            <button
                type="submit"
                id="wd-signin-btn"
                className="block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
            >
                Sign in
            </button>
            <Link href="/account/signup" id="wd-signup-link" className="text-blue-600">
                Sign up
            </Link>
        </form>
    );
}
