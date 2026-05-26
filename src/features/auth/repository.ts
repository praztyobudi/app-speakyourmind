import "server-only";

import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { divisions, sessions, users } from "@/db/schema";

export async function findUserByUsername(username: string) {
  return db.query.users.findFirst({
    where: eq(users.username, username.toLowerCase()),
  });
}

export async function findDivisionsForRegister() {
  return db
    .select({
      id: divisions.id,
      name: divisions.name,
    })
    .from(divisions)
    .orderBy(divisions.name);
}

export async function insertRegisteredUser(input: {
  name: string;
  username: string;
  passwordHash: string;
  divisionId: string;
}) {
  const [user] = await db
    .insert(users)
    .values({
      name: input.name,
      username: input.username,
      passwordHash: input.passwordHash,
      divisionId: input.divisionId,
      role: "USER",
    })
    .returning({ id: users.id });

  return user;
}

export async function findValidSession(tokenHash: string) {
  const rows = await db
    .select({
      session: sessions,
      user: users,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date())))
    .limit(1);

  return rows[0] ?? null;
}

export async function insertSession(input: {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
}) {
  await db.insert(sessions).values(input);
}

export async function deleteSession(tokenHash: string) {
  await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
}
