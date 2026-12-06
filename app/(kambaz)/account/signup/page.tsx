"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

// The two account types a person can pick for themself. ADMIN is never offered here.
type SignupRole = "STUDENT" | "FACULTY";

export default function Signup() {
    const [user, setUser] = useState<{ username: string; password: string; role: SignupRole }>({
        username: "",
        password: "",
        role: "STUDENT",
    });
    const [error, setError] = useState<string | null>(null);
    const { setCurrentUser } = useAccountContext();
    const router = useRouter();

    const signup = async () => {
        if (!user.username.trim() || !user.password) return;
        try {
            const current = await client.signup({
                ...user,
                firstName: "",
                lastName: "",
                email: "",
                loginId: "",
                section: "",
                lastActivity: "",
                totalActivity: "",
            });
            setCurrentUser(current);
            router.push("/account/profile");
        } catch (e) {
            setError(
                axios.isAxiosError(e)
                    ? (e.response?.data?.message ?? e.message)
                    : String(e),
            );
        }
    };

    return (
        <div id="wd-signup-screen" className="max-w-sm space-y-3">
            <h1 className="text-2xl font-semibold">Sign up</h1>
            {error && (
                <p id="wd-signup-error" className="rounded bg-red-100 px-3 py-2 text-red-800">
                    {error}
                </p>
            )}
            <input
                id="wd-username"
                placeholder="username"
                className="wd-username w-full rounded border border-neutral-300 px-3 py-2"
                value={user.username}
                onChange={(e) => setUser({ ...user, username: e.target.value })}
            />
            <input
                id="wd-password"
                placeholder="password"
                type="password"
                className="wd-password w-full rounded border border-neutral-300 px-3 py-2"
                value={user.password}
                onChange={(e) => setUser({ ...user, password: e.target.value })}
            />
            <label htmlFor="wd-role" className="block text-sm text-neutral-700">
                I am a
            </label>
            <select
                id="wd-role"
                className="wd-role w-full rounded border border-neutral-300 px-3 py-2"
                value={user.role}
                onChange={(e) => setUser({ ...user, role: e.target.value as SignupRole })}
            >
                <option value="STUDENT">Student</option>
                <option value="FACULTY">Faculty</option>
            </select>
            <button
                type="button"
                onClick={signup}
                id="wd-signup-btn"
                className="block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
            >
                Sign up
            </button>
            <Link href="/account/signin" className="text-blue-600">Sign in</Link>
        </div>
    );
}
