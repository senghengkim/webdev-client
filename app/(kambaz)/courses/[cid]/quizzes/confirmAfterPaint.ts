// window.confirm freezes the page until the user answers, so if it opens inside a click handler the
// browser can't redraw anything (not even the ⋮ menu closing) and reports a slow interaction (INP).
// This lets the browser paint the click's result first, then asks.
//   if (!(await confirmAfterPaint("Delete it?"))) return;
export default async function confirmAfterPaint(message: string): Promise<boolean> {
    await new Promise<void>((resolve) => {
        // requestAnimationFrame runs just before the next paint; the setTimeout runs right after it.
        requestAnimationFrame(() => setTimeout(resolve, 0));
        // Browsers skip animation frames while a page isn't being drawn, so never wait more than 100 ms.
        setTimeout(resolve, 100);
    });
    return window.confirm(message);
}
