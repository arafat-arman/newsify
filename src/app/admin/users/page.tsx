import { asc } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { db, users } from "@/db";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { createUser, deleteUser, resetPassword } from "../actions";

export default async function UsersAdmin() {
  const me = await requireUser();
  const rows = await db
    .select({ id: users.id, name: users.name, email: users.email, createdAt: users.createdAt, lockedUntil: users.lockedUntil })
    .from(users)
    .orderBy(asc(users.createdAt));

  return (
    <div className="max-w-4xl space-y-8">
      <h1 className="text-2xl font-bold">Users</h1>
      <p className="text-sm text-stone-500">All users have full admin access.</p>

      <div className="divide-y divide-stone-200 rounded border border-stone-200 bg-white">
        {rows.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-48 flex-1">
              <p className="font-medium">{u.name} {u.id === me.id && <span className="text-xs text-stone-500">(you)</span>}</p>
              <p className="text-sm text-stone-500">{u.email} · since {formatDate(u.createdAt)}</p>
            </div>
            <ActionForm action={resetPassword} className="flex flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={u.id} />
              <input name="password" type="password" required minLength={8} placeholder="New password" aria-label={`New password for ${u.email}`} autoComplete="new-password" className="input w-40" />
              <button className="btn">Set password</button>
            </ActionForm>
            {u.id !== me.id && (
              <ActionForm action={deleteUser} confirm={`Delete ${u.email}?`}>
                <input type="hidden" name="id" value={u.id} />
                <button className="btn-danger">Delete</button>
              </ActionForm>
            )}
          </div>
        ))}
      </div>

      <section className="rounded border border-stone-200 bg-white p-4">
        <h2 className="mb-3 font-semibold">Add user</h2>
        <ActionForm action={createUser} className="flex flex-wrap items-center gap-2">
          <input name="name" required placeholder="Name" aria-label="Name" className="input w-40" />
          <input name="email" type="email" required placeholder="Email" aria-label="Email" className="input w-56" />
          <input name="password" type="password" required minLength={8} placeholder="Password (8+)" aria-label="Password" autoComplete="new-password" className="input w-40" />
          <button className="btn-primary">Create</button>
        </ActionForm>
      </section>
    </div>
  );
}
