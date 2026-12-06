"use client";

// WYSIWYG editor for quiz descriptions and question text. Stores HTML.
// TipTap touches the DOM, so it must be a Client Component, and
// immediatelyRender: false stops it rendering during SSR (avoids hydration errors).
import { useEffect } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

export default function RichTextEditor({
    value,
    onChange,
    id,
}: {
    value: string;
    onChange: (html: string) => void;
    id?: string;
}) {
    const editor = useEditor({
        extensions: [StarterKit],
        content: value,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                ...(id ? { id } : {}),
                class: "wd-rich-text min-h-[150px] p-3 focus:outline-none",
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

    // TipTap v3 doesn't re-render on every transaction; subscribe to the
    // toolbar's active states so the buttons highlight correctly.
    const active = useEditorState({
        editor,
        selector: ({ editor }) => ({
            bold: editor?.isActive("bold") ?? false,
            italic: editor?.isActive("italic") ?? false,
            underline: editor?.isActive("underline") ?? false,
            h3: editor?.isActive("heading", { level: 3 }) ?? false,
            bulletList: editor?.isActive("bulletList") ?? false,
            orderedList: editor?.isActive("orderedList") ?? false,
        }),
    });

    if (!editor) {
        return <div className="min-h-[190px] border border-neutral-300 bg-neutral-50" />;
    }

    const buttons = [
        { key: "bold", label: "B", title: "Bold", run: () => editor.chain().focus().toggleBold().run() },
        { key: "italic", label: "I", title: "Italic", run: () => editor.chain().focus().toggleItalic().run() },
        { key: "underline", label: "U", title: "Underline", run: () => editor.chain().focus().toggleUnderline().run() },
        { key: "h3", label: "H", title: "Heading", run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
        { key: "bulletList", label: "• List", title: "Bulleted list", run: () => editor.chain().focus().toggleBulletList().run() },
        { key: "orderedList", label: "1. List", title: "Numbered list", run: () => editor.chain().focus().toggleOrderedList().run() },
    ] as const;

    return (
        <div className="wd-rich-text-editor border border-neutral-300 bg-white">
            <div className="flex flex-wrap gap-1 border-b border-neutral-300 bg-neutral-50 p-1">
                {buttons.map((b) => (
                    <button
                        key={b.key}
                        type="button"
                        title={b.title}
                        onClick={b.run}
                        className={`rounded px-2 py-1 text-sm ${
                            active?.[b.key] ? "bg-neutral-300 font-semibold" : "hover:bg-neutral-200"
                        }`}
                    >
                        {b.label}
                    </button>
                ))}
            </div>
            <EditorContent editor={editor} />
        </div>
    );
}
