import "server-only";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { findUserByUsername } from "./repository";
import { setSession } from "./session";

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter.")
    .max(80, "Username maksimal 80 karakter.")
    .transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Password wajib diisi."),
});

export async function login(input: unknown) {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false as const,
      message: parsed.error.issues[0]?.message ?? "Data login tidak valid.",
    };
  }

  const user = await findUserByUsername(parsed.data.username);

  if (!user) {
    return { ok: false as const, message: "Username atau password salah." };
  }

  const passwordMatches = await bcrypt.compare(parsed.data.password, user.passwordHash);

  if (!passwordMatches) {
    return { ok: false as const, message: "Username atau password salah." };
  }

  await setSession(user.id);
  return { ok: true as const };
}
