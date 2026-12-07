"use client";

// Shows HTML written with RichTextEditor (quiz descriptions, question text), read-only.
//
// Why not just <div dangerouslySetInnerHTML={{ __html: html }} />? That puts whatever HTML the server
// sends straight into the page, and HTML can carry code (e.g. <img src=x onerror="...">) that would run
// in a student's browser. TipTap instead reads the HTML into its document model, which only knows
// paragraphs, headings, lists, bold, italic, colors, font sizes, ... Anything else (scripts, event attributes) is dropped,
// so only safe formatting reaches the page.
import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { richTextExtensions } from "./rich-text/extensions";

export default function RichTextView({ html, id }: { html: string; id?: string }) {
    const editor = useEditor({
        // The same list as the editor, so colors, font sizes, superscript, ... survive. Anything not in it
        // is still dropped.
        extensions: richTextExtensions,
        content: html,
        editable: false, // read-only: no cursor, no typing
        immediatelyRender: false, // TipTap needs the browser, so don't render it on the server
        editorProps: {
            attributes: { ...(id ? { id } : {}), class: "wd-rich-text-view" },
        },
    });

    // When the HTML changes (e.g. the quiz finished loading), show the new content.
    useEffect(() => {
        if (editor && html !== editor.getHTML()) {
            editor.commands.setContent(html, { emitUpdate: false });
        }
    }, [editor, html]);

    return <EditorContent editor={editor} />;
}
