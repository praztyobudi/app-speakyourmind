import "server-only";

import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { divisions, users, type UserRole } from "@/db/schema";

export async function findAdminUsers() {
  return db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      role: users.role,
      divisionId: users.divisionId,
      divisionName: divisions.name,
      createdAt: users.createdAt,
    })
    .from(users)
    .leftJoin(divisions, eq(users.divisionId, divisions.id))
    .orderBy(users.name);
}

export async function findAdminDivisions() {
  return db
    .select({
      id: divisions.id,
      name: divisions.name,
      userCount: count(users.id),
    })
    .from(divisions)
    .leftJoin(users, eq(users.divisionId, divisions.id))
    .groupBy(divisions.id)
    .orderBy(divisions.name);
}

export async function insertDivision(name: string) {
  await db.insert(divisions).values({ name });
}

export async function updateDivision(input: { id: string; name: string }) {
  await db
    .update(divisions)
    .set({ name: input.name, updatedAt: new Date() })
    .where(eq(divisions.id, input.id));
}

export async function insertUser(input: {
  name: string;
  username: string;
  passwordHash: string;
  role: UserRole;
  divisionId: string | null;
}) {
  await db.insert(users).values(input);
}

export async function updateUser(input: {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  divisionId: string | null;
}) {
  await db
    .update(users)
    .set({
      name: input.name,
      username: input.username,
      role: input.role,
      divisionId: input.divisionId,
      updatedAt: new Date(),
    })
    .where(eq(users.id, input.id));
}

export async function updateUserPassword(input: {
  id: string;
  passwordHash: string;
}) {
  await db
    .update(users)
    .set({
      passwordHash: input.passwordHash,
      updatedAt: new Date(),
    })
    .where(eq(users.id, input.id));
}
