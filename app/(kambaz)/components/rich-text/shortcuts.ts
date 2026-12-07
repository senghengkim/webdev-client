// Keyboard shortcuts, written the way the user's computer names the keys: "⌘B" on a Mac, "Ctrl+B"
// elsewhere. TipTap already handles these keys; this file only shows them in menus and in the
// "Keyboard shortcuts" panel. (The bars only appear in the browser, so `navigator` exists here.)
const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

// keys: "B", "Shift+Z", "Alt+2", ...
export function shortcut(keys: string): string {
    if (!isMac()) return `Ctrl+${keys}`;
    return `⌘${keys.replace("Shift+", "⇧").replace("Alt+", "⌥")}`;
}

export const SHORTCUTS: [action: string, keys: string][] = [
    ["Bold", "B"],
    ["Italic", "I"],
    ["Underline", "U"],
    ["Strikethrough", "Shift+S"],
    ["Superscript", "."],
    ["Subscript", ","],
    ["Inline code", "E"],
    ["Heading 2", "Alt+2"],
    ["Heading 3", "Alt+3"],
    ["Paragraph", "Alt+0"],
    ["Bulleted list", "Shift+8"],
    ["Numbered list", "Shift+7"],
    ["Quote", "Shift+B"],
    ["Undo", "Z"],
    ["Redo", "Shift+Z"],
];
