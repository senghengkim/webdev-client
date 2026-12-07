"use client";

// WYSIWYG editor for quiz descriptions and question text. Stores HTML.
// Styled after Canvas's editor: a menu bar (Edit View Insert Format Tools Table), a toolbar (font size,
// Paragraph, B I U, text color, highlight, T², ⋮), the text box, and a status bar (element path,
// shortcuts, word count, HTML editor, fullscreen, resize handle). The pieces live in ./rich-text/.
//
// TipTap touches the DOM, so it must be a Client Component, and immediatelyRender: false stops it
// rendering during SSR (avoids hydration errors).
import { useEffect, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { richTextExtensions } from "./rich-text/extensions";
import { readEditorState } from "./rich-text/editorState";
import MenuBar from "./rich-text/MenuBar";
import Toolbar from "./rich-text/Toolbar";
import StatusBar from "./rich-text/StatusBar";
import { SHORTCUTS, shortcut } from "./rich-text/shortcuts";

const MIN_HEIGHT = 80;
const MAX_HEIGHT = 800;

export default function RichTextEditor({
    value,
    onChange,
    id,
    labelledBy,
}: {
    value: string;
    onChange: (html: string) => void;
    id?: string; // put on the editable text box
    labelledBy?: string; // id of the visible label ("Quiz Instructions:"), for screen readers
}) {
    const [height, setHeight] = useState(180); // the text box's height in px (the resize handle changes it)
    const [fullscreen, setFullscreen] = useState(false);
    const [sourceMode, setSourceMode] = useState(false); // editing the raw HTML in a textarea
    const [source, setSource] = useState(""); // the textarea's text while in sourceMode
    const [showShortcuts, setShowShortcuts] = useState(false);

    const editor = useEditor({
        extensions: richTextExtensions,
        content: value,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                ...(id ? { id } : {}),
                ...(labelledBy ? { "aria-labelledby": labelledBy } : {}),
                class: "wd-rich-text min-h-full px-3 py-1 text-base text-[#2d3b45] focus:outline-none",
            },
        },
        onUpdate: ({ editor }) => onChange(editor.getHTML()),
    });

    // Load content that arrives later (e.g. after fetching a quiz) without
    // resetting the cursor on every keystroke.
    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value, { emitUpdate: false });
        }
    }, [editor, value]);

    // TipTap v3 doesn't re-render on every keystroke. useEditorState re-runs readEditorState after each
    // change and re-renders the bars only when something they show changed (a button turned on, the
    // word count, ...).
    // Gotcha: useEditorState only re-reads after the editor's first change, so right after the editor
    // is created it still says null. Until then, read the state directly.
    const watched = useEditorState({
        editor,
        selector: ({ editor }) => (editor ? readEditorState(editor) : null),
    });
    const state = watched ?? (editor ? readEditorState(editor) : null);

    // Escape leaves fullscreen (and closes the shortcuts panel).
    useEffect(() => {
        if (!fullscreen && !showShortcuts) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            if (showShortcuts) setShowShortcuts(false);
            else setFullscreen(false);
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [fullscreen, showShortcuts]);

    if (!editor || !state) {
        // Same size as the real editor, so the page doesn't jump when it appears.
        return <div className="h-[290px] rounded border border-[#c7cdd1] bg-neutral-50" />;
    }

    // </> : switch between the formatted text and its HTML. Typing in the HTML box updates the editor
    // (and so the draft) right away; TipTap drops any HTML it doesn't understand (e.g. <script>).
    const toggleSource = () => {
        if (!sourceMode) setSource(editor.getHTML());
        else editor.commands.focus();
        setSourceMode(!sourceMode);
    };
    const resize = (h: number) => setHeight(Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, Math.round(h))));

    return (
        <div
            className={`wd-rich-text-editor flex flex-col gap-1 ${
                fullscreen ? "fixed inset-0 z-50 overflow-auto bg-white p-4" : "relative"
            }`}
        >
            <MenuBar
                editor={editor}
                state={state}
                sourceMode={sourceMode}
                fullscreen={fullscreen}
                onToggleSource={toggleSource}
                onToggleFullscreen={() => setFullscreen(!fullscreen)}
                onShowShortcuts={() => setShowShortcuts(true)}
            />
            <Toolbar editor={editor} state={state} disabled={sourceMode} />

            {/* The text box. Its height comes from the resize handle; in fullscreen it fills the screen. */}
            <div
                className={`overflow-y-auto rounded border border-[#c7cdd1] bg-white focus-within:border-red-600 focus-within:ring-1 focus-within:ring-red-600 ${
                    fullscreen ? "min-h-0 flex-1" : ""
                }`}
                style={fullscreen ? undefined : { height }}
            >
                {sourceMode && (
                    <textarea
                        id={id ? `${id}-html` : undefined}
                        aria-label="HTML source"
                        spellCheck={false}
                        className="block h-full w-full resize-none border-0 p-3 font-mono text-sm text-[#2d3b45] focus:outline-none"
                        value={source}
                        onChange={(e) => {
                            setSource(e.target.value);
                            editor.commands.setContent(e.target.value, { emitUpdate: true });
                        }}
                    />
                )}
                {/* Hidden (not removed) in HTML mode, so TipTap keeps its state. */}
                <EditorContent editor={editor} className={sourceMode ? "hidden" : "h-full"} />
            </div>

            <StatusBar
                state={state}
                sourceMode={sourceMode}
                fullscreen={fullscreen}
                height={height}
                onResize={resize}
                onToggleSource={toggleSource}
                onToggleFullscreen={() => setFullscreen(!fullscreen)}
                onShowShortcuts={() => setShowShortcuts(true)}
            />

            {showShortcuts && (
                <div
                    role="dialog"
                    aria-label="Keyboard shortcuts"
                    className="absolute top-12 right-0 left-0 z-40 mx-auto max-w-md rounded border border-[#c7cdd1] bg-white p-4 text-sm text-[#2d3b45] shadow-xl"
                >
                    <div className="mb-2 flex items-center justify-between">
                        <h3 className="m-0 text-base font-semibold">Keyboard shortcuts</h3>
                        <button
                            type="button"
                            aria-label="Close"
                            className="rounded border-0 bg-transparent px-2 py-1 text-lg hover:bg-[#eef0f2]"
                            onClick={() => setShowShortcuts(false)}
                        >
                            ×
                        </button>
                    </div>
                    <table className="w-full border-collapse">
                        <tbody>
                            {SHORTCUTS.map(([action, keys]) => (
                                <tr key={action} className="border-t border-[#e5e7eb]">
                                    <td className="py-1">{action}</td>
                                    <td className="py-1 text-right font-mono text-neutral-600">{shortcut(keys)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
