"use client";

import type { Editor } from "@tiptap/react";
import { Dropdown, MenuItem, MenuSeparator } from "./Dropdown";
import type { EditorState } from "./editorState";
import { shortcut } from "./shortcuts";

// The top row: Edit  View  Insert  Format  Tools  Table, like Canvas. Each word opens a menu of
// editor commands. editor.chain().focus()....run() = "put the cursor back in the text, then do this".
export default function MenuBar({
    editor,
    state,
    sourceMode,
    fullscreen,
    onToggleSource,
    onToggleFullscreen,
    onShowShortcuts,
}: {
    editor: Editor;
    state: EditorState;
    sourceMode: boolean;
    fullscreen: boolean;
    onToggleSource: () => void;
    onToggleFullscreen: () => void;
    onShowShortcuts: () => void;
}) {
    const run = () => editor.chain().focus();
    // While the raw HTML is being edited, the formatting menus are off (they work on the visual text).
    const off = sourceMode;

    return (
        <div role="menubar" className="flex flex-wrap items-center gap-1 text-[15px]">
            <Dropdown label="Edit" title="Edit" disabled={off}>
                {(close) => (
                    <>
                        <MenuItem close={close} disabled={!state.canUndo} shortcut={shortcut("Z")} onSelect={() => run().undo().run()}>
                            Undo
                        </MenuItem>
                        <MenuItem close={close} disabled={!state.canRedo} shortcut={shortcut("Shift+Z")} onSelect={() => run().redo().run()}>
                            Redo
                        </MenuItem>
                        <MenuSeparator />
                        <MenuItem close={close} shortcut={shortcut("A")} onSelect={() => run().selectAll().run()}>
                            Select all
                        </MenuItem>
                    </>
                )}
            </Dropdown>

            <Dropdown label="View" title="View">
                {(close) => (
                    <>
                        <MenuItem close={close} active={fullscreen} onSelect={onToggleFullscreen}>
                            Fullscreen
                        </MenuItem>
                        <MenuItem close={close} active={sourceMode} onSelect={onToggleSource}>
                            HTML editor
                        </MenuItem>
                    </>
                )}
            </Dropdown>

            <Dropdown label="Insert" title="Insert" disabled={off}>
                {(close) => (
                    <>
                        <MenuItem close={close} onSelect={() => run().setHorizontalRule().run()}>
                            Horizontal line
                        </MenuItem>
                        <MenuItem close={close} active={state.blockquote} onSelect={() => run().toggleBlockquote().run()}>
                            Quote
                        </MenuItem>
                        <MenuItem close={close} active={state.codeBlock} onSelect={() => run().toggleCodeBlock().run()}>
                            Code block
                        </MenuItem>
                    </>
                )}
            </Dropdown>

            <Dropdown label="Format" title="Format" disabled={off}>
                {(close) => (
                    <>
                        <MenuItem close={close} active={state.bold} shortcut={shortcut("B")} onSelect={() => run().toggleBold().run()}>
                            Bold
                        </MenuItem>
                        <MenuItem close={close} active={state.italic} shortcut={shortcut("I")} onSelect={() => run().toggleItalic().run()}>
                            Italic
                        </MenuItem>
                        <MenuItem close={close} active={state.underline} shortcut={shortcut("U")} onSelect={() => run().toggleUnderline().run()}>
                            Underline
                        </MenuItem>
                        <MenuItem close={close} active={state.strike} shortcut={shortcut("Shift+S")} onSelect={() => run().toggleStrike().run()}>
                            Strikethrough
                        </MenuItem>
                        <MenuItem close={close} active={state.superscript} shortcut={shortcut(".")} onSelect={() => run().toggleSuperscript().run()}>
                            Superscript
                        </MenuItem>
                        <MenuItem close={close} active={state.subscript} shortcut={shortcut(",")} onSelect={() => run().toggleSubscript().run()}>
                            Subscript
                        </MenuItem>
                        <MenuItem close={close} active={state.code} shortcut={shortcut("E")} onSelect={() => run().toggleCode().run()}>
                            Code
                        </MenuItem>
                        <MenuSeparator />
                        {/* unsetAllMarks: remove bold/color/size/...; clearNodes: headings, lists, quotes -> paragraphs */}
                        <MenuItem close={close} onSelect={() => run().unsetAllMarks().clearNodes().run()}>
                            Clear formatting
                        </MenuItem>
                    </>
                )}
            </Dropdown>

            <Dropdown label="Tools" title="Tools">
                {(close) => (
                    <>
                        {/* Information only, so it's a disabled row */}
                        <MenuItem close={close} disabled>
                            Word count: {state.words} words, {state.characters} characters
                        </MenuItem>
                        <MenuItem close={close} onSelect={onShowShortcuts}>
                            Keyboard shortcuts
                        </MenuItem>
                    </>
                )}
            </Dropdown>

            <Dropdown label="Table" title="Table" disabled={off}>
                {(close) => (
                    <MenuItem close={close} disabled>
                        Tables aren&apos;t supported in this editor
                    </MenuItem>
                )}
            </Dropdown>
        </div>
    );
}
