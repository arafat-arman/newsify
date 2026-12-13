// Creates the first admin + default categories. Safe to re-run.
import { config } from "dotenv";
config({ path: ".env.local" });

(async () => {
  const { db, users, categories } = await import("../src/db");
  const { hashPassword } = await import("../src/lib/password");
  const { slugify } = await import("../src/lib/slug");

  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) {
    throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (8+ chars) in .env.local");
  }

  await db
    .insert(users)
    .values({ email, name: process.env.SEED_ADMIN_NAME || "Admin", passwordHash: await hashPassword(password) })
    .onConflictDoNothing();

  const defaults = ["National", "World", "Business", "Sports", "Entertainment", "Opinion", "Tech", "Lifestyle"];
  await db
    .insert(categories)
    .values(defaults.map((name, i) => ({ name, slug: slugify(name), position: i })))
    .onConflictDoNothing();

  console.log(`Seeded admin ${email} and ${defaults.length} categories.`);
  process.exit(0);
})();
