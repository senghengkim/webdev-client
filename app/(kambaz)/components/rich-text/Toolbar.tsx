"use client";

import { useState, type ReactNode } from "react";
import type { Editor } from "@tiptap/react";
import { LuHighlighter } from "react-icons/lu";
import {
    MdCode,
    MdFormatBold,
    MdFormatClear,
    MdFormatItalic,
    MdFormatListBulleted,
    MdFormatListNumbered,
    MdFormatQuote,
    MdFormatUnderlined,
    MdHorizontalRule,
    MdKeyboardArrowDown,
    MdMoreVert,
    MdStrikethroughS,
    MdSubscript,
    MdSuperscript,
} from "react-icons/md";
import { Dropdown, keepSelection, MenuItem, toolButton } from "./Dropdown";
import type { EditorState } from "./editorState";
import { shortcut } from "./shortcuts";

// Canvas's font sizes. 12pt is the normal size, so picking it removes the size instead of storing it.
const FONT_SIZES = ["8pt", "10pt", "12pt", "14pt", "18pt", "24pt", "36pt"];

// The "Paragraph" dropdown: which kind of block the cursor is in.
const BLOCKS: { tag: string; label: string }[] = [
    { tag: "h2", label: "Heading 2" },
    { tag: "h3", label: "Heading 3" },
    { tag: "h4", label: "Heading 4" },
    { tag: "pre", label: "Preformatted" },
    { tag: "p", label: "Paragraph" },
];

// Swatches for text color and highlight (the same set for both, like Canvas).
const PALETTE = [
    "#000000", "#2D3B45", "#6B7780", "#C7CDD1", "#FFFFFF", "#E0061F",
    "#FC5E13", "#FAB901", "#0B874B", "#0374B5", "#9E58BD", "#BF32A4",
    "#FFF59D", "#FFE0B2", "#C8E6C9", "#BBDEFB", "#E1BEE7", "#F8BBD0",
];

// The second row of the toolbar is hidden behind ⋮ until it's opened, like Canvas.
export default function Toolbar({
    editor,
    state,
    disabled,
}: {
    editor: Editor;
    state: EditorState;
    disabled: boolean;
}) {
    const [showMore, setShowMore] = useState(false);
    const run = () => editor.chain().focus();
    const blockLabel = BLOCKS.find((b) => b.tag === state.block)?.label ?? `Heading ${state.block.slice(1)}`;

    const setBlock = (tag: string) => {
        if (tag === "p") run().setParagraph().run();
        else if (tag === "pre") run().setCodeBlock().run();
        else run().setHeading({ level: Number(tag.slice(1)) as 2 | 3 | 4 }).run();
    };

    return (
        <div className="text-[15px]">
            <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5">
                <Dropdown
                    id="wd-rte-font-size"
                    title="Font sizes"
                    disabled={disabled}
                    label={
                        <>
                            {state.fontSize || "12pt"} <MdKeyboardArrowDown className="text-lg text-neutral-500" />
                        </>
                    }
                >
                    {(close) =>
                        FONT_SIZES.map((size) => (
                            <MenuItem
                                key={size}
                                close={close}
                                active={(state.fontSize || "12pt") === size}
                                onSelect={() =>
                                    size === "12pt" ? run().unsetFontSize().run() : run().setFontSize(size).run()
                                }
                            >
                                {size}
                            </MenuItem>
                        ))
                    }
                </Dropdown>

                <Dropdown
                    id="wd-rte-blocks"
                    title="Blocks"
                    disabled={disabled}
                                        label={
                        <>
                            {blockLabel} <MdKeyboardArrowDown className="text-lg text-neutral-500" />
                        </>
                    }
                >
                    {(close) =>
                        BLOCKS.map((b) => (
                            <MenuItem key={b.tag} close={close} active={state.block === b.tag} onSelect={() => setBlock(b.tag)}>
                                {b.label}
                            </MenuItem>
                        ))
                    }
                </Dropdown>

                <Divider />

                <ToggleButton title={`Bold (${shortcut("B")})`} on={state.bold} disabled={disabled} onClick={() => run().toggleBold().run()}>
                    <MdFormatBold className="text-2xl" />
                </ToggleButton>
                <ToggleButton title={`Italic (${shortcut("I")})`} on={state.italic} disabled={disabled} onClick={() => run().toggleItalic().run()}>
                    <MdFormatItalic className="text-2xl" />
                </ToggleButton>
                <ToggleButton title={`Underline (${shortcut("U")})`} on={state.underline} disabled={disabled} onClick={() => run().toggleUnderline().run()}>
                    <MdFormatUnderlined className="text-2xl" />
                </ToggleButton>

                {/* Text color: an "A" with a bar underneath in the current color */}
                <Dropdown
                    id="wd-rte-color"
                    title="Text color"
                    disabled={disabled}
                    label={
                        <>
                            <span className="flex flex-col items-center leading-none">
                                <span className="text-lg font-medium">A</span>
                                <span className="mt-0.5 h-[3px] w-5" style={{ backgroundColor: state.color || "#2D3B45" }} />
                            </span>
                            <MdKeyboardArrowDown className="text-lg text-neutral-500" />
                        </>
                    }
                >
                    {(close) => (
                        <ColorPalette
                            close={close}
                            current={state.color}
                            noneLabel="Default color"
                            onPick={(color) => (color ? run().setColor(color).run() : run().unsetColor().run())}
                        />
                    )}
                </Dropdown>

                {/* Highlight: a marker with a bar underneath in the current highlight color */}
                <Dropdown
                    id="wd-rte-highlight"
                    title="Background color"
                    disabled={disabled}
                    label={
                        <>
                            <span className="flex flex-col items-center leading-none">
                                <LuHighlighter className="text-lg" />
                                <span className="mt-0.5 h-[3px] w-5" style={{ backgroundColor: state.highlight || "#2D3B45" }} />
                            </span>
                            <MdKeyboardArrowDown className="text-lg text-neutral-500" />
                        </>
                    }
                >
                    {(close) => (
                        <ColorPalette
                            close={close}
                            current={state.highlight}
                            noneLabel="No highlight"
                            onPick={(color) =>
                                color ? run().setBackgroundColor(color).run() : run().unsetBackgroundColor().run()
                            }
                        />
                    )}
                </Dropdown>

                {/* T² : superscript / subscript */}
                <Dropdown
                    id="wd-rte-script"
                    title="Superscript and subscript"
                    disabled={disabled}
                    label={
                        <>
                            {state.subscript ? <MdSubscript className="text-2xl" /> : <MdSuperscript className="text-2xl" />}
                            <MdKeyboardArrowDown className="text-lg text-neutral-500" />
                        </>
                    }
                >
                    {(close) => (
                        <>
                            <MenuItem close={close} active={state.superscript} shortcut={shortcut(".")} onSelect={() => run().toggleSuperscript().run()}>
                                Superscript
                            </MenuItem>
                            <MenuItem close={close} active={state.subscript} shortcut={shortcut(",")} onSelect={() => run().toggleSubscript().run()}>
                                Subscript
                            </MenuItem>
                        </>
                    )}
                </Dropdown>

                <Divider />

                <ToggleButton title="More" on={showMore} disabled={disabled} onClick={() => setShowMore(!showMore)}>
                    <MdMoreVert className="text-2xl" />
                </ToggleButton>
            </div>

            {/* The extra buttons ⋮ shows */}
            {showMore && !disabled && (
                <div role="toolbar" aria-label="More formatting" className="mt-1 flex flex-wrap items-center gap-1 border-t border-[#e5e7eb] pt-1">
                    <ToggleButton title={`Bulleted list (${shortcut("Shift+8")})`} on={state.bulletList} onClick={() => run().toggleBulletList().run()}>
                        <MdFormatListBulleted className="text-2xl" />
                    </ToggleButton>
                    <ToggleButton title={`Numbered list (${shortcut("Shift+7")})`} on={state.orderedList} onClick={() => run().toggleOrderedList().run()}>
                        <MdFormatListNumbered className="text-2xl" />
                    </ToggleButton>
                    <ToggleButton title={`Strikethrough (${shortcut("Shift+S")})`} on={state.strike} onClick={() => run().toggleStrike().run()}>
                        <MdStrikethroughS className="text-2xl" />
                    </ToggleButton>
                    <ToggleButton title="Quote" on={state.blockquote} onClick={() => run().toggleBlockquote().run()}>
                        <MdFormatQuote className="text-2xl" />
                    </ToggleButton>
                    <ToggleButton title={`Code (${shortcut("E")})`} on={state.code} onClick={() => run().toggleCode().run()}>
                        <MdCode className="text-2xl" />
                    </ToggleButton>
                    <ToggleButton title="Horizontal line" on={false} onClick={() => run().setHorizontalRule().run()}>
                        <MdHorizontalRule className="text-2xl" />
                    </ToggleButton>
                    <ToggleButton title="Clear formatting" on={false} onClick={() => run().unsetAllMarks().clearNodes().run()}>
                        <MdFormatClear className="text-2xl" />
                    </ToggleButton>
                </div>
            )}
        </div>
    );
}

// A grey vertical line between groups of buttons.
const Divider = () => <span aria-hidden className="mx-0.5 h-6 w-px bg-[#c7cdd1]" />;

// An on/off button (Bold, Italic, ...). aria-pressed tells screen readers whether it's on.
function ToggleButton({
    title,
    on,
    disabled,
    onClick,
    children,
}: {
    title: string;
    on: boolean;
    disabled?: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            title={title}
            aria-label={title}
            aria-pressed={on}
            disabled={disabled}
            onMouseDown={keepSelection}
            onClick={onClick}
            className={`${toolButton} ${on ? "bg-[#e0e3e6]" : ""}`}
        >
            {children}
        </button>
    );
}

// The grid of color swatches inside the color and highlight dropdowns.
function ColorPalette({
    close,
    current,
    noneLabel,
    onPick,
}: {
    close: () => void;
    current: string;
    noneLabel: string;
    onPick: (color: string | null) => void;
}) {
    const pick = (color: string | null) => {
        close();
        onPick(color);
    };
    return (
        <div className="w-56 p-2">
            <button
                type="button"
                onMouseDown={keepSelection}
                onClick={() => pick(null)}
                className="mb-2 w-full rounded border border-[#c7cdd1] bg-white px-2 py-1 text-left text-[#2d3b45] hover:bg-[#eef0f2]"
            >
                {noneLabel}
            </button>
            <div className="grid grid-cols-6 gap-1.5">
                {PALETTE.map((color) => (
                    <button
                        key={color}
                        type="button"
                        title={color}
                        aria-label={color}
                        onMouseDown={keepSelection}
                        onClick={() => pick(color)}
                        style={{ backgroundColor: color }}
                        className={`h-7 w-7 rounded-sm border border-[#c7cdd1] p-0 ${
                            sameColor(current, color) ? "ring-2 ring-red-600 ring-offset-1" : ""
                        }`}
                    />
                ))}
            </div>
        </div>
    );
}

// "#E0061F" and "rgb(224, 6, 31)" are the same color. (A color picked here is stored as hex, but after
// the quiz is saved and reloaded the browser hands it back as rgb(...).)
function sameColor(a: string, b: string): boolean {
    const norm = (c: string) => {
        const hex = c.trim().match(/^#([0-9a-f]{6})$/i);
        if (!hex) return c.replace(/\s/g, "").toLowerCase();
        const n = parseInt(hex[1], 16);
        return `rgb(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255})`;
    };
    return !!a && norm(a) === norm(b);
}
