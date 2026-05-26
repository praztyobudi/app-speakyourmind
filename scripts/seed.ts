import "dotenv/config";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, dbClient } from "../src/db";
import { divisions, users, type NewUser } from "../src/db/schema";

const seedDivisions = ["HR", "Finance", "Operations", "IT"];

const divisionIds = new Map<string, string>();

for (const divisionName of seedDivisions) {
  const existingDivision = await db.query.divisions.findFirst({
    where: eq(divisions.name, divisionName),
  });

  if (existingDivision) {
    divisionIds.set(divisionName, existingDivision.id);
  } else {
    const [division] = await db
      .insert(divisions)
      .values({ name: divisionName })
      .returning({ id: divisions.id });

    divisionIds.set(divisionName, division.id);
  }
}

const seedUsers: Array<
  Omit<NewUser, "passwordHash" | "divisionId"> & {
    password: string;
    divisionName: string;
  }
> = [
  {
    name: "Manager Admin",
    username: "admin",
    password: "admin12345",
    role: "ADMIN",
    divisionName: "HR",
  },
  {
    name: "Staff User",
    username: "staff",
    password: "user12345",
    role: "USER",
    divisionName: "Operations",
  },
];

for (const seedUser of seedUsers) {
  const passwordHash = await bcrypt.hash(seedUser.password, 10);
  const divisionId = divisionIds.get(seedUser.divisionName);

  if (!divisionId) {
    throw new Error(`Divisi ${seedUser.divisionName} tidak ditemukan.`);
  }

  const existingUser = await db.query.users.findFirst({
    where: eq(users.username, seedUser.username),
  });

  if (existingUser) {
    await db
      .update(users)
      .set({
        name: seedUser.name,
        passwordHash,
        role: seedUser.role,
        divisionId,
        updatedAt: new Date(),
      })
      .where(eq(users.username, seedUser.username));
  } else {
    await db.insert(users).values({
      name: seedUser.name,
      username: seedUser.username,
      passwordHash,
      role: seedUser.role,
      divisionId,
    });
  }
}

console.log("Seed selesai.");
console.log("Divisi: HR, Finance, Operations, IT");
console.log("Admin: admin / admin12345");
console.log("User : staff / user12345");

await dbClient.end({ timeout: 5 });
