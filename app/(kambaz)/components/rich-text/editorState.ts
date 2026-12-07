import type { Editor } from "@tiptap/react";

// Everything the menu bar, toolbar and status bar need to show about the editor right now: which
// buttons are "on", the current font size / color / block type, the element path and the word count.
// RichTextEditor reads this with useEditorState, which re-renders the bars only when a value changes.
export function readEditorState(editor: Editor) {
    const { $from } = editor.state.selection;
    const textStyle = editor.getAttributes("textStyle");
    const text = editor.getText().trim();

    // The element path shown bottom-left, like Canvas: "p", or "ul > li > p" inside a list.
    const path: string[] = [];
    for (let depth = 1; depth <= $from.depth; depth++) {
        const node = $from.node(depth);
        path.push(TAGS[node.type.name] ?? (node.type.name === "heading" ? `h${node.attrs.level}` : node.type.name));
    }

    return {
        bold: editor.isActive("bold"),
        italic: editor.isActive("italic"),
        underline: editor.isActive("underline"),
        strike: editor.isActive("strike"),
        code: editor.isActive("code"),
        superscript: editor.isActive("superscript"),
        subscript: editor.isActive("subscript"),
        bulletList: editor.isActive("bulletList"),
        orderedList: editor.isActive("orderedList"),
        blockquote: editor.isActive("blockquote"),
        codeBlock: editor.isActive("codeBlock"),
        // "p", "h2", "h3", ... or "pre": what the "Paragraph" dropdown shows.
        block: $from.parent.type.name === "heading" ? `h${$from.parent.attrs.level}` : (TAGS[$from.parent.type.name] ?? "p"),
        fontSize: (textStyle.fontSize as string | undefined) ?? "",
        color: (textStyle.color as string | undefined) ?? "",
        highlight: (textStyle.backgroundColor as string | undefined) ?? "",
        canUndo: editor.can().undo(),
        canRedo: editor.can().redo(),
        path: path.join(" > "),
        words: text ? text.split(/\s+/).length : 0,
        characters: editor.getText().length,
    };
}

export type EditorState = ReturnType<typeof readEditorState>;

// TipTap's names for things -> the HTML tag Canvas shows.
const TAGS: Record<string, string> = {
    paragraph: "p",
    bulletList: "ul",
    orderedList: "ol",
    listItem: "li",
    blockquote: "blockquote",
    codeBlock: "pre",
};
