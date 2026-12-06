"use client";

import { useEffect, useRef, useState } from "react";
import { IoEllipsisVertical } from "react-icons/io5";
import { FaBan, FaCheckCircle, FaCopy, FaPencilAlt, FaTrash } from "react-icons/fa";

// The ⋮ button on each quiz row (faculty only). Clicking it opens a small menu with Edit, Delete,
// Publish/Unpublish and Copy. The menu closes when you pick an item, click anywhere else, or press Escape.
// This component only shows the menu; the Quiz List page decides what each item does.
export default function QuizContextMenu({
    quizId,
    title,
    published,
    onEdit,
    onDelete,
    onTogglePublish,
    onCopy,
}: {
    quizId: string;
    title: string;
    published: boolean;
    onEdit: () => void;
    onDelete: () => void;
    onTogglePublish: () => void;
    onCopy: () => void;
}) {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null); // the button + menu, to tell "inside" from "outside"

    // While the menu is open, listen for clicks and key presses on the whole page.
    useEffect(() => {
        if (!open) return;
        const onPointerDown = (e: MouseEvent) => {
            // A click outside the button and menu closes it.
            if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        // Clean up when the menu closes (or the row goes away), so the listeners don't pile up.
        return () => {
            document.removeEventListener("mousedown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    // Close the menu first, then do the action.
    const choose = (action: () => void) => () => {
        setOpen(false);
        action();
    };

    // border-0 bg-transparent: this part of the site has no CSS reset, so buttons would otherwise get
    // the browser's default raised grey border.
    const itemClass =
        "flex w-full items-center gap-2 border-0 bg-transparent px-3 py-2 text-left text-sm hover:bg-neutral-100";

    return (
        <div ref={wrapperRef} className="relative shrink-0">
            <button
                type="button"
                id={`wd-quiz-menu-${quizId}`}
                aria-label={`Options for ${title}`}
                aria-haspopup="menu"
                aria-expanded={open}
                className="rounded border-0 bg-transparent p-1 hover:bg-neutral-100"
                onClick={() => setOpen(!open)}
            >
                <IoEllipsisVertical className="text-xl" />
            </button>
            {open && (
                // absolute + right-0: float the menu under the button, lined up with its right edge,
                // on top of the rows below (z-10) instead of pushing them down.
                <div
                    role="menu"
                    className="absolute top-full right-0 z-10 mt-1 w-40 rounded border border-neutral-300 bg-white py-1 shadow-lg"
                >
                    <button type="button" role="menuitem" className={`wd-quiz-edit ${itemClass}`} onClick={choose(onEdit)}>
                        <FaPencilAlt className="text-blue-600" /> Edit
                    </button>
                    <button type="button" role="menuitem" className={`wd-quiz-delete ${itemClass}`} onClick={choose(onDelete)}>
                        <FaTrash className="text-red-600" /> Delete
                    </button>
                    <button
                        type="button"
                        role="menuitem"
                        className={`wd-quiz-publish ${itemClass}`}
                        onClick={choose(onTogglePublish)}
                    >
                        {published ? (
                            <>
                                <FaBan className="text-neutral-500" /> Unpublish
                            </>
                        ) : (
                            <>
                                <FaCheckCircle className="text-green-600" /> Publish
                            </>
                        )}
                    </button>
                    <button type="button" role="menuitem" className={`wd-quiz-copy ${itemClass}`} onClick={choose(onCopy)}>
                        <FaCopy className="text-neutral-600" /> Copy
                    </button>
                </div>
            )}
        </div>
    );
}
