"use client";

import type { JSONContent } from "@tiptap/core";
import { EditorContent, useEditor } from "@tiptap/react";
import { Placeholder } from "@tiptap/extensions";
import { useState } from "react";
import { EditorSkeleton } from "@/components/skeletons";
import { extensions } from "@/lib/content";
import { uploadImage } from "@/lib/upload";

export function Editor({ initial, onChange }: { initial: JSONContent; onChange: (doc: JSONContent) => void }) {
  const editor = useEditor({
    extensions: [...extensions, Placeholder.configure({ placeholder: "Write the story…" })],
    content: initial,
    immediatelyRender: false, // avoid SSR hydration mismatch
    editorProps: { attributes: { class: "article-body" } },
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
    shouldRerenderOnTransaction: true, // ponytail: re-render toolbar on every keystroke; fine for one editor per page
  });
  const [uploading, setUploading] = useState(false);

  if (!editor) return <EditorSkeleton />;
  const chain = () => editor.chain().focus();
  const on = (name: string, attrs?: Record<string, unknown>) => editor.isActive(name, attrs);

  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (leave empty to remove)", prev ?? "https://");
    if (url === null) return;
    if (!url.trim()) chain().extendMarkRange("link").unsetLink().run();
    else chain().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const onImage = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = ""; // allow re-picking the same file
    if (!file) return;
    setUploading(true);
    try {
      chain().setImage({ src: await uploadImage(file) }).run();
    } catch (e) {
      alert(`Upload failed: ${(e as Error).message}`);
    } finally {
      setUploading(false);
    }
  };

  const btn = (active: boolean, label: string, run: () => void, title = label) => (
    <button
      type="button"
      title={title}
      aria-pressed={active}
      onClick={run}
      onMouseDown={(e) => e.preventDefault()} // keep editor focus/selection
      className={`rounded px-2 py-1 text-sm ${active ? "bg-stone-900 text-white" : "hover:bg-stone-200"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="rounded border border-stone-300 bg-white">
      <div className="sticky top-0 z-10 flex flex-wrap gap-1 border-b border-stone-200 bg-stone-50 p-1.5">
        {btn(on("bold"), "B", () => chain().toggleBold().run(), "Bold")}
        {btn(on("italic"), "I", () => chain().toggleItalic().run(), "Italic")}
        {btn(on("heading", { level: 2 }), "H2", () => chain().toggleHeading({ level: 2 }).run())}
        {btn(on("heading", { level: 3 }), "H3", () => chain().toggleHeading({ level: 3 }).run())}
        {btn(on("bulletList"), "• List", () => chain().toggleBulletList().run())}
        {btn(on("orderedList"), "1. List", () => chain().toggleOrderedList().run())}
        {btn(on("blockquote"), "❝ Quote", () => chain().toggleBlockquote().run())}
        {btn(on("link"), "Link", setLink)}
        <label className="cursor-pointer rounded px-2 py-1 text-sm hover:bg-stone-200">
          {uploading ? "Uploading…" : "Image"}
          <input type="file" accept="image/*" hidden disabled={uploading} onChange={(e) => onImage(e.target)} />
        </label>
        {btn(false, "―", () => chain().setHorizontalRule().run(), "Divider")}
        {btn(false, "↶", () => chain().undo().run(), "Undo")}
        {btn(false, "↷", () => chain().redo().run(), "Redo")}
      </div>
      <EditorContent editor={editor} className="p-4" />
    </div>
  );
}
