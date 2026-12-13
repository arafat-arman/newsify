// Self-check for the non-trivial pure helpers: `npm run check`
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "../src/lib/password";
import { slugify } from "../src/lib/slug";
import { sanitizeDoc } from "../src/lib/content";

(async () => {
  const h = await hashPassword("hunter22");
  assert.equal(await verifyPassword("hunter22", h), true);
  assert.equal(await verifyPassword("wrong", h), false);
  assert.equal(await verifyPassword("x", "garbage"), false);

  assert.equal(slugify("  Café Owners Protest!  "), "cafe-owners-protest");
  assert.equal(slugify("--Hello   World--"), "hello-world");

  const doc = sanitizeDoc({
    type: "doc",
    content: [
      { type: "paragraph", content: [
        { type: "text", text: "bad", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] },
        { type: "text", text: "ok", marks: [{ type: "link", attrs: { href: "https://x.com" } }] },
      ] },
      { type: "image", attrs: { src: "javascript:alert(1)" } },
      { type: "image", attrs: { src: "https://img.example/a.png" } },
    ],
  });
  const p = doc.content![0].content!;
  assert.deepEqual(p[0].marks, []);
  assert.equal(p[1].marks![0].attrs!.href, "https://x.com");
  assert.equal(doc.content!.length, 2);
  assert.equal(doc.content![1].attrs!.src, "https://img.example/a.png");

  console.log("all checks passed");
})();
