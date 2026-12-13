import { upload } from "@vercel/blob/client";

// Browser → Vercel Blob directly (bypasses the 4.5 MB function body limit). /api/upload checks the session.
export async function uploadImage(file: File) {
  const blob = await upload(`posts/${file.name}`, file, { access: "public", handleUploadUrl: "/api/upload" });
  return blob.url;
}
