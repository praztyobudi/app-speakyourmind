import "server-only";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { findUserByUsername, insertRegisteredUser } from "./repository";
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

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(120),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter.")
    .max(80)
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Username hanya boleh huruf, angka, titik, garis bawah, atau strip.",
    )
    .transform((value) => value.toLowerCase()),
  password: z.string().min(8, "Password minimal 8 karakter."),
  divisionId: z.string().uuid("Pilih divisi yang benar."),
  registerCode: z.string().trim().min(1, "Kode registrasi wajib diisi."),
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

function isUniqueError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

export async function register(input: unknown) {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false as const,
      message: parsed.error.issues[0]?.message ?? "Data registrasi tidak valid.",
    };
  }

  if (!process.env.REGISTER_CODE) {
    return {
      ok: false as const,
      message: "REGISTER_CODE belum diatur di environment.",
    };
  }

  if (parsed.data.registerCode !== process.env.REGISTER_CODE) {
    return { ok: false as const, message: "Kode registrasi salah." };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  try {
    const user = await insertRegisteredUser({
      name: parsed.data.name,
      username: parsed.data.username,
      passwordHash,
      divisionId: parsed.data.divisionId,
    });

    await setSession(user.id);
  } catch (error) {
    if (isUniqueError(error)) {
      return { ok: false as const, message: "Username sudah dipakai." };
    }

    throw error;
  }

  return { ok: true as const };
}
