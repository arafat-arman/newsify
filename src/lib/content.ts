import Image from "@tiptap/extension-image";
import StarterKit from "@tiptap/starter-kit";
import type { JSONContent } from "@tiptap/core";

// Shared by the editor (client) and the renderer (server) so both agree on the schema.
export const extensions = [
  StarterKit.configure({ link: { openOnClick: false } }),
  Image,
];

const safeUrl = (u: unknown) => typeof u === "string" && /^(https?:|mailto:|\/)/i.test(u.trim());

// Drop javascript:/data: URLs from links and images before saving. The editor
// already blocks them, but the JSON comes from the client and can't be trusted.
export function sanitizeDoc(node: JSONContent): JSONContent {
  const out: JSONContent = { ...node };
  if (node.marks) {
    out.marks = node.marks.filter((m) => m.type !== "link" || safeUrl(m.attrs?.href));
  }
  if (node.content) {
    out.content = node.content
      .filter((c) => c.type !== "image" || safeUrl(c.attrs?.src))
      .map(sanitizeDoc);
  }
  return out;
}

export function docToText(node: JSONContent): string {
  if (node.text) return node.text;
  return (node.content ?? []).map(docToText).join(node.type === "doc" ? "\n" : " ");
}
