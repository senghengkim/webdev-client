"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

const buttonClass =
    "inline-block rounded bg-blue-600 px-3 py-1 text-white no-underline hover:bg-blue-700";
const inputClass = "rounded border border-gray-300 px-2 py-1";

export default function QueryParameters() {
    const [a, setA] = useState("34");
    const [b, setB] = useState("23");
    const calculator = (operation: string) =>
        `${HTTP_SERVER}/lab5/calculator?operation=${operation}&a=${a}&b=${b}`;
    return (
        <div id="wd-query-parameters">
            <h3>Query Parameters</h3>
            <div className="flex gap-2 mb-2">
                <input
                    id="wd-query-parameter-a"
                    className={inputClass}
                    type="number"
                    value={a}
                    onChange={(e) => setA(e.target.value)}
                />
                <input
                    id="wd-query-parameter-b"
                    className={inputClass}
                    type="number"
                    value={b}
                    onChange={(e) => setB(e.target.value)}
                />
            </div>
            <div className="flex flex-wrap gap-2">
                <a id="wd-query-parameter-add" className={buttonClass} href={calculator("add")}>
                    Add {a} + {b}
                </a>
                <a id="wd-query-parameter-subtract" className={buttonClass} href={calculator("subtract")}>
                    Subtract {a} - {b}
                </a>
                <a id="wd-query-parameter-multiply" className={buttonClass} href={calculator("multiply")}>
                    Multiply {a} * {b}
                </a>
                <a id="wd-query-parameter-divide" className={buttonClass} href={calculator("divide")}>
                    Divide {a} / {b}
                </a>
            </div>
            <hr />
        </div>
    );
}
