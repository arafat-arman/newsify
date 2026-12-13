"use server";

import { eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, users } from "@/db";
import { createSession, destroySession } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
// Compared against when the email is unknown, so response time doesn't reveal which emails exist.
const DUMMY_HASH = "00000000000000000000000000000000:" + "0".repeat(128);

export async function login(_prev: string | null, form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const [user] = await db.select().from(users).where(eq(users.email, email));

  if (user?.lockedUntil && user.lockedUntil > new Date()) {
    return `Too many failed attempts. Try again in ${LOCK_MINUTES} minutes.`;
  }

  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    // ponytail: per-account lockout only; add per-IP rate limiting (e.g. Vercel Firewall rule) if brute force becomes real
    if (user) {
      const locked = user.failedLogins + 1 >= MAX_ATTEMPTS;
      await db
        .update(users)
        .set({
          failedLogins: locked ? 0 : user.failedLogins + 1,
          lockedUntil: locked ? sql`now() + interval '${sql.raw(String(LOCK_MINUTES))} minutes'` : null,
        })
        .where(eq(users.id, user.id));
    }
    return "Wrong email or password.";
  }

  await db.update(users).set({ failedLogins: 0, lockedUntil: null }).where(eq(users.id, user.id));
  await createSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
