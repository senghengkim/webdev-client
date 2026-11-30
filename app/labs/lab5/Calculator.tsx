"use client";

import { useState } from "react";

const SYMBOLS: Record<string, string> = {
    add: "+",
    subtract: "-",
    multiply: "*",
    divide: "/",
};

type CalculatorResponse = {
    a?: number;
    b?: number;
    operation?: string;
    result?: number;
    error?: string;
};

const inputClass = "rounded border border-gray-300 px-2 py-1";

export default function CalculatorNextWebApiClient() {
    const [a, setA] = useState("3");
    const [b, setB] = useState("5");
    const [operation, setOperation] = useState("add");
    const [result, setResult] = useState("");
    const [error, setError] = useState<string | null>(null);

    const calculate = async (op: string = operation) => {
        try {
            const params = new URLSearchParams({ a, b, operation: op });
            const response = await fetch(`/api/lab5/calculator?${params}`);
            const data: CalculatorResponse = await response.json();
            if (!response.ok || data.error) {
                setResult("");
                setError(data.error ?? `HTTP ${response.status}`);
                return;
            }
            setError(null);
            setResult(`${data.a} ${SYMBOLS[data.operation ?? ""] ?? data.operation} ${data.b} = ${data.result}`);
        } catch (e) {
            setResult("");
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    return (
        <div id="wd-calculator-next-web-api">
            <h3>Next.js Calculator Web API</h3>
            <div className="flex flex-wrap items-center gap-2 mb-2">
                <input
                    id="wd-calculator-a"
                    className={`${inputClass} w-24`}
                    type="number"
                    value={a}
                    onChange={(e) => setA(e.target.value)}
                />
                <select
                    id="wd-calculator-operation"
                    className={inputClass}
                    value={operation}
                    onChange={(e) => {
                        setOperation(e.target.value);
                        calculate(e.target.value);
                    }}
                >
                    <option value="add">+ add</option>
                    <option value="subtract">- subtract</option>
                    <option value="multiply">* multiply</option>
                    <option value="divide">/ divide</option>
                </select>
                <input
                    id="wd-calculator-b"
                    className={`${inputClass} w-24`}
                    type="number"
                    value={b}
                    onChange={(e) => setB(e.target.value)}
                />
                <button
                    type="button"
                    id="wd-calculator-calculate"
                    className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
                    onClick={() => calculate()}
                >
                    Calculate
                </button>
            </div>
            <input
                id="wd-calculator-result"
                className={`${inputClass} w-72 bg-gray-50`}
                readOnly
                value={result}
                placeholder="Result"
            />
            {error && (
                <p id="wd-calculator-error" className="mt-2 rounded bg-red-100 px-3 py-2 text-red-800">
                    {error}
                </p>
            )}
            <hr />
        </div>
    );
}
