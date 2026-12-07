import StarterKit from "@tiptap/starter-kit";
import { BackgroundColor, Color, FontSize, TextStyle } from "@tiptap/extension-text-style";
import { Superscript } from "@tiptap/extension-superscript";
import { Subscript } from "@tiptap/extension-subscript";

// What the rich text editor understands. Both the editor (RichTextEditor) and the read-only viewer
// (RichTextView) must use the SAME list: the viewer drops anything it doesn't know, so a color or
// font size added in the editor would vanish when a student views it.
//
// StarterKit: paragraphs, headings, lists, bold, italic, underline, strike, code, quotes, undo/redo.
// TextStyle: the <span style="..."> that Color, BackgroundColor (highlight) and FontSize write into.
// Superscript / Subscript: x² and x₂.
export const richTextExtensions = [
    StarterKit,
    TextStyle,
    Color,
    BackgroundColor,
    FontSize,
    Superscript,
    Subscript,
];
