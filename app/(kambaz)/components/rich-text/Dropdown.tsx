"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Shared look for the editor's buttons, close to Canvas: no border, dark slate text, a light grey
// background on hover. (border-0 bg-transparent: this part of the site has no CSS reset, so buttons
// would otherwise get the browser's raised grey border.)
export const toolButton =
    "inline-flex h-9 items-center gap-0.5 rounded border-0 bg-transparent px-1.5 text-[#2d3b45] hover:bg-[#eef0f2] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent";

// Clicking a toolbar button would normally move the keyboard focus to the button, which takes the
// selection away from the text. preventDefault on mousedown keeps the text selected.
export const keepSelection = (e: React.MouseEvent) => e.preventDefault();

// A button that opens a small menu under it (or above it, with `up`). The menu closes when an item is
// picked, on a click anywhere else, or on Escape, like the quiz ⋮ menu.
// `children` is a function that gets `close`, so items can close the menu after they run.
export function Dropdown({
    label,
    title,
    children,
    disabled,
    up,
    align = "left",
    className = "",
    id,
}: {
    label: ReactNode;
    title: string;
    children: (close: () => void) => ReactNode;
    disabled?: boolean;
    up?: boolean;
    align?: "left" | "right";
    className?: string;
    id?: string;
}) {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onMouseDown = (e: MouseEvent) => {
            if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onMouseDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("mousedown", onMouseDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    return (
        <div ref={wrapperRef} className="relative">
            <button
                type="button"
                id={id}
                title={title}
                aria-label={title}
                aria-haspopup="menu"
                aria-expanded={open}
                disabled={disabled}
                onMouseDown={keepSelection}
                onClick={() => setOpen(!open)}
                className={`${toolButton} ${open ? "bg-[#eef0f2]" : ""} ${className}`}
            >
                {label}
            </button>
            {open && (
                <div
                    role="menu"
                    className={`absolute z-30 min-w-48 rounded border border-[#c7cdd1] bg-white py-1 text-sm shadow-lg ${
                        up ? "bottom-full mb-1" : "top-full mt-1"
                    } ${align === "right" ? "right-0" : "left-0"}`}
                >
                    {children(() => setOpen(false))}
                </div>
            )}
        </div>
    );
}

// One row of a Dropdown menu: a ✓ when it's on, the words, and the keyboard shortcut on the right.
export function MenuItem({
    close,
    onSelect,
    active,
    disabled,
    shortcut,
    children,
}: {
    close: () => void;
    onSelect?: () => void;
    active?: boolean;
    disabled?: boolean;
    shortcut?: string;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            role="menuitem"
            disabled={disabled}
            onMouseDown={keepSelection}
            onClick={() => {
                close();
                onSelect?.();
            }}
            className="flex w-full items-center gap-2 border-0 bg-transparent px-3 py-1.5 text-left whitespace-nowrap text-[#2d3b45] hover:bg-[#eef0f2] disabled:cursor-default disabled:text-neutral-400 disabled:hover:bg-transparent"
        >
            <span className="w-4 shrink-0 text-center">{active ? "✓" : ""}</span>
            <span className="flex-1">{children}</span>
            {shortcut && <span className="pl-6 text-xs text-neutral-500">{shortcut}</span>}
        </button>
    );
}

// A thin line between groups of menu items.
export const MenuSeparator = () => <div role="separator" className="my-1 border-t border-[#e5e7eb]" />;
