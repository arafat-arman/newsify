"use client";
/* eslint-disable @next/next/no-img-element */

import type { JSONContent } from "@tiptap/core";
import { startTransition, useActionState, useRef, useState } from "react";
import type { Category, Post } from "@/db/schema";
import { uploadImage } from "@/lib/upload";
import { savePost } from "../actions";
import { Editor } from "./editor";

const EMPTY_DOC: JSONContent = { type: "doc", content: [{ type: "paragraph" }] };

export function PostForm({ post, categories, defaultByline, notice, breakingActive = false }: {
  post?: Post;
  breakingActive?: boolean;
  categories: Category[];
  defaultByline: string;
  notice?: string;
}) {
  const [state, action, pending] = useActionState(savePost, notice ? { ok: true, message: notice } : null);
  const initialBody = (post?.body as JSONContent) ?? EMPTY_DOC;
  const body = useRef<JSONContent>(initialBody);
  const [cover, setCover] = useState(post?.coverImage ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const onCover = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      setCover(await uploadImage(file));
    } catch (e) {
      setUploadError((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <form
      // onSubmit + transition instead of action={...}: React would otherwise reset the fields after saving.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        fd.set("body", JSON.stringify(body.current));
        startTransition(() => action(fd));
      }}
      className="grid gap-6 lg:grid-cols-[1fr_300px]"
    >
      {post && <input type="hidden" name="id" value={post.id} />}

      <div className="space-y-4">
        <input name="title" defaultValue={post?.title} required placeholder="Headline" aria-label="Headline"
          className="w-full border-0 border-b border-stone-300 bg-transparent pb-2 font-serif text-3xl font-bold outline-none focus:border-stone-900" />
        <textarea name="excerpt" defaultValue={post?.excerpt} rows={2} placeholder="Short summary (shown on cards and in link previews)"
          aria-label="Summary" className="input" />
        <Editor initial={initialBody} onChange={(doc) => (body.current = doc)} />
      </div>

      <aside className="space-y-5">
        <div className="space-y-3 rounded border border-stone-200 bg-white p-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" defaultChecked={post?.published} /> Published
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" defaultChecked={post?.featured} /> Featured (homepage top)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="breaking" defaultChecked={breakingActive} /> Breaking (ticker, 24h)
          </label>
          <button disabled={pending || uploading} className="btn-primary w-full">{pending ? "Saving…" : "Save"}</button>
          {state && (
            <p role="status" className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</p>
          )}
        </div>

        <div className="space-y-3 rounded border border-stone-200 bg-white p-4 text-sm">
          <label className="block">
            <span className="font-medium">Category</span>
            <select name="categoryId" defaultValue={post?.categoryId ?? ""} required className="input mt-1">
              <option value="" disabled>Choose…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="font-medium">Byline</span>
            <input name="byline" defaultValue={post?.byline ?? defaultByline} className="input mt-1" />
          </label>
          <label className="block">
            <span className="font-medium">URL slug</span>
            <input name="slug" defaultValue={post?.slug} placeholder="auto from headline" className="input mt-1" />
          </label>
        </div>

        <div className="space-y-2 rounded border border-stone-200 bg-white p-4 text-sm">
          <span className="font-medium">Cover image</span>
          {cover && <img src={cover} alt="" className="aspect-video w-full rounded object-cover" />}
          <input type="file" accept="image/*" aria-label="Upload cover image" onChange={(e) => onCover(e.target.files?.[0])} className="block w-full text-xs" />
          {uploading && <p className="text-stone-500">Uploading…</p>}
          {uploadError && <p className="text-red-700">{uploadError}</p>}
          <input name="coverImage" value={cover} onChange={(e) => setCover(e.target.value)} placeholder="…or paste image URL"
            aria-label="Cover image URL" className="input" />
          {cover && <button type="button" className="text-xs text-stone-500 underline" onClick={() => setCover("")}>Remove image</button>}
        </div>
      </aside>
    </form>
  );
}
