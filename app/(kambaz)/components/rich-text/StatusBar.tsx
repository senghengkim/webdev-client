"use client";

import { useRef } from "react";
import { MdCloseFullscreen, MdCode, MdDragIndicator, MdOpenInFull, MdOutlineKeyboard } from "react-icons/md";
import { keepSelection } from "./Dropdown";
import type { EditorState } from "./editorState";

// The bar under the text box, like Canvas: the element path on the left ("p"), and on the right the
// keyboard-shortcuts button, the word count, the HTML editor switch </>, fullscreen, and a handle you
// drag to make the box taller or shorter.
export default function StatusBar({
    state,
    sourceMode,
    fullscreen,
    height,
    onResize,
    onToggleSource,
    onToggleFullscreen,
    onShowShortcuts,
}: {
    state: EditorState;
    sourceMode: boolean;
    fullscreen: boolean;
    height: number;
    onResize: (height: number) => void;
    onToggleSource: () => void;
    onToggleFullscreen: () => void;
    onShowShortcuts: () => void;
}) {
    // Where the drag started: the pointer's y and the box's height at that moment.
    const drag = useRef<{ y: number; height: number } | null>(null);

    // Red like Canvas's status bar links. border-0 bg-transparent: no CSS reset on this part of the site.
    const item =
        "inline-flex h-8 items-center gap-1 rounded border-0 bg-transparent px-2 text-red-600 hover:bg-[#eef0f2]";
    const divider = <span aria-hidden className="h-5 w-px bg-[#c7cdd1]" />;

    return (
        <div className="flex items-center justify-between pt-1 text-[15px]">
            {/* e.g. "p" or "ul > li > p". Nothing while editing raw HTML. */}
            <span className="pl-1 text-[#2d3b45]" aria-label="Element path">
                {sourceMode ? "" : state.path}
            </span>

            <div className="flex items-center gap-1">
                <button type="button" title="Keyboard shortcuts" aria-label="Keyboard shortcuts" onMouseDown={keepSelection} onClick={onShowShortcuts} className={item}>
                    <MdOutlineKeyboard className="text-2xl" />
                </button>
                {divider}
                <span id="wd-rte-word-count" className="px-2 text-red-600">
                    {state.words} {state.words === 1 ? "word" : "words"}
                </span>
                {divider}
                <button
                    type="button"
                    title={sourceMode ? "Switch to the rich text editor" : "Switch to the HTML editor"}
                    aria-label={sourceMode ? "Switch to the rich text editor" : "Switch to the HTML editor"}
                    aria-pressed={sourceMode}
                    onMouseDown={keepSelection}
                    onClick={onToggleSource}
                    className={`${item} ${sourceMode ? "bg-[#eef0f2]" : ""}`}
                >
                    <MdCode className="text-2xl" />
                </button>
                <button
                    type="button"
                    title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                    aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                    onMouseDown={keepSelection}
                    onClick={onToggleFullscreen}
                    className={item}
                >
                    {fullscreen ? <MdCloseFullscreen className="text-xl" /> : <MdOpenInFull className="text-xl" />}
                </button>

                {/* Resize handle: drag it with the mouse, or focus it and use the up/down arrow keys.
                    setPointerCapture keeps the drag going even when the pointer leaves the handle. */}
                {!fullscreen && (
                    <span
                        role="separator"
                        aria-orientation="horizontal"
                        aria-label="Resize the text box"
                        aria-valuenow={height}
                        tabIndex={0}
                        title="Drag to resize"
                        className="inline-flex h-8 w-6 cursor-ns-resize touch-none items-center justify-center rounded border border-transparent text-[#2d3b45] hover:bg-[#eef0f2] focus:border-red-600 focus:outline-none"
                        onPointerDown={(e) => {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            drag.current = { y: e.clientY, height };
                        }}
                        onPointerMove={(e) => {
                            if (drag.current) onResize(drag.current.height + e.clientY - drag.current.y);
                        }}
                        onPointerUp={() => (drag.current = null)}
                        onKeyDown={(e) => {
                            if (e.key === "ArrowDown") onResize(height + 20);
                            if (e.key === "ArrowUp") onResize(height - 20);
                        }}
                    >
                        <MdDragIndicator className="text-xl" />
                    </span>
                )}
            </div>
        </div>
    );
}
