"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

const buttonClass =
    "inline-block rounded bg-blue-600 px-3 py-1 text-white no-underline hover:bg-blue-700";
const inputClass = "rounded border border-gray-300 px-2 py-1";

export default function PathParameters() {
    const [a, setA] = useState("34");
    const [b, setB] = useState("23");
    return (
        <div id="wd-path-parameters">
            <h3>Path Parameters</h3>
            <div className="flex gap-2 mb-2">
                <input
                    id="wd-path-parameter-a"
                    className={inputClass}
                    type="number"
                    value={a}
                    onChange={(e) => setA(e.target.value)}
                />
                <input
                    id="wd-path-parameter-b"
                    className={inputClass}
                    type="number"
                    value={b}
                    onChange={(e) => setB(e.target.value)}
                />
            </div>
            <div className="flex flex-wrap gap-2">
                <a
                    id="wd-path-parameter-add"
                    className={buttonClass}
                    href={`${HTTP_SERVER}/lab5/add/${a}/${b}`}
                >
                    Add {a} + {b}
                </a>
                <a
                    id="wd-path-parameter-subtract"
                    className={buttonClass}
                    href={`${HTTP_SERVER}/lab5/subtract/${a}/${b}`}
                >
                    Subtract {a} - {b}
                </a>
                <a
                    id="wd-path-parameter-multiply"
                    className={buttonClass}
                    href={`${HTTP_SERVER}/lab5/multiply/${a}/${b}`}
                >
                    Multiply {a} * {b}
                </a>
                <a
                    id="wd-path-parameter-divide"
                    className={buttonClass}
                    href={`${HTTP_SERVER}/lab5/divide/${a}/${b}`}
                >
                    Divide {a} / {b}
                </a>
            </div>
            <hr />
        </div>
    );
}
