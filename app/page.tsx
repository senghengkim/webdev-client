import Link from "next/link";
import "./landing.css";

// Landing page ("/"): the first thing a reviewer sees. Says what the project is, who built it (name and
// course section), and where the live app, the API, the source code and the design document are.
// It's public: no sign-in needed. "Open Kambaz" goes to Sign in.

const TEAM = [{ name: "Hengkim Seng", section: "CS 5610-02 (Web Development, Fall 2026, Mondays)" }];

const CLIENT_REPO = "https://github.com/senghengkim/webdev-client/tree/project";
const SERVER_REPO = "https://github.com/senghengkim/webdev-server/tree/project";
const DESIGN_DOC = "https://github.com/senghengkim/webdev-client/blob/project/docs/DESIGN.md";
const API_URL = "https://webdev-server-project-4sut.onrender.com";

const LINKS = [
    { id: "wd-landing-client-repo", href: CLIENT_REPO, label: "Frontend source (Next.js)", note: "github.com/senghengkim/webdev-client · branch project" },
    { id: "wd-landing-server-repo", href: SERVER_REPO, label: "Backend source (Node / Express)", note: "github.com/senghengkim/webdev-server · branch project" },
    { id: "wd-landing-design-doc", href: DESIGN_DOC, label: "Design and user guide", note: "Goals, architecture, design decisions, how to use it" },
    { id: "wd-landing-api", href: API_URL, label: "Live API (Render)", note: "webdev-server-project-4sut.onrender.com" },
];

const FEATURES = [
    "Faculty create quizzes with three question types: multiple choice, true/false and fill in the blank",
    "Canvas-style settings: time limit, multiple attempts, access code, shuffle, one question at a time, lock questions, show correct answers",
    "Rich text (WYSIWYG) quiz instructions and question text",
    "Faculty preview a quiz as a student would, graded on the spot",
    "Students take published quizzes, graded on the server; their latest attempt is saved with ✓ / ✗ per question",
];

export default function Landing() {
    return (
        <div id="wd-landing" className="mx-auto w-full max-w-3xl space-y-8 px-6 py-10">
            <header className="space-y-2">
                <p className="m-0 text-sm font-semibold tracking-wide text-red-700 uppercase">CS 5610 Final Project</p>
                <h1 className="m-0 text-4xl font-bold">Kambaz Quizzes</h1>
                <p className="m-0 text-lg text-neutral-600">
                    A Quizzes section for Kambaz, the course&apos;s Canvas-style learning management system. Built with
                    Next.js, Zustand, Node / Express and MongoDB.
                </p>
                <div className="flex flex-wrap gap-3 pt-3">
                    <Link
                        id="wd-landing-open-kambaz"
                        href="/account/signin"
                        className="rounded bg-red-600 px-5 py-2.5 font-medium text-white no-underline hover:bg-red-700"
                    >
                        Open Kambaz
                    </Link>
                    <Link
                        id="wd-landing-labs"
                        href="/labs"
                        className="rounded border border-neutral-300 px-5 py-2.5 font-medium text-neutral-800 no-underline hover:bg-neutral-100"
                    >
                        Labs
                    </Link>
                </div>
            </header>

            <section aria-labelledby="wd-landing-team-heading" className="space-y-2">
                <h2 id="wd-landing-team-heading" className="m-0 text-xl font-semibold">
                    Team
                </h2>
                <ul id="wd-landing-team" className="m-0 list-none space-y-1 p-0">
                    {TEAM.map((member) => (
                        <li key={member.name}>
                            <span className="font-medium">{member.name}</span>
                            <span className="text-neutral-600"> · {member.section}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <section aria-labelledby="wd-landing-links-heading" className="space-y-2">
                <h2 id="wd-landing-links-heading" className="m-0 text-xl font-semibold">
                    Source code and documents
                </h2>
                <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
                    {LINKS.map((link) => (
                        <li key={link.id}>
                            <a
                                id={link.id}
                                href={link.href}
                                target="_blank"
                                rel="noreferrer"
                                className="block h-full rounded border border-neutral-300 px-4 py-3 text-neutral-900 no-underline hover:border-red-600"
                            >
                                <span className="block font-medium text-red-700">{link.label} ↗</span>
                                <span className="block text-sm text-neutral-600">{link.note}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </section>

            <section aria-labelledby="wd-landing-features-heading" className="space-y-2">
                <h2 id="wd-landing-features-heading" className="m-0 text-xl font-semibold">
                    What it does
                </h2>
                <ul className="m-0 list-disc space-y-1 pl-5">
                    {FEATURES.map((feature) => (
                        <li key={feature}>{feature}</li>
                    ))}
                </ul>
            </section>

            <section aria-labelledby="wd-landing-try-heading" className="space-y-2">
                <h2 id="wd-landing-try-heading" className="m-0 text-xl font-semibold">
                    Try it
                </h2>
                <ol className="m-0 list-decimal space-y-1 pl-5">
                    <li>Click Open Kambaz, then Sign up. Choose Faculty or Student in the role dropdown.</li>
                    <li>Faculty: create a course on the Dashboard, open it, go to Quizzes and click + Quiz.</li>
                    <li>Students: on the Dashboard click Browse all courses, Enroll, then open the course&apos;s Quizzes.</li>
                </ol>
                <p className="m-0 text-sm text-neutral-500">
                    The API runs on Render&apos;s free tier, so the first request after a quiet period can take about a minute.
                </p>
            </section>
        </div>
    );
}
