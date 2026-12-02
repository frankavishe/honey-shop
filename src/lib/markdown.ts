import "server-only";
import { marked } from "marked";

/** Render admin-authored markdown. Raw HTML in the source is escaped, not rendered. */
export function renderMarkdown(src: string): string {
  const escaped = src.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // restore blockquote markers that start a line
  const restored = escaped.replace(/^&gt;/gm, ">");
  return marked.parse(restored, { async: false, gfm: true, breaks: false }) as string;
}
