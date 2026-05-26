"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/session";
import {
  insertDivision,
  insertUser,
  updateDivision,
  updateUser,
  updateUserPassword,
} from "./repository";

const roleSchema = z.enum(["ADMIN", "USER"]);

const divisionSchema = z.object({
  name: z.string().trim().min(2, "Nama divisi minimal 2 karakter.").max(120),
});

const updateDivisionSchema = divisionSchema.extend({
  id: z.string().uuid("ID divisi tidak valid."),
});

const userSchema = z.object({
  name: z.string().trim().min(2, "Nama user minimal 2 karakter.").max(120),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter.")
    .max(80)
    .regex(/^[a-zA-Z0-9._-]+$/, "Username hanya boleh huruf, angka, titik, garis bawah, atau strip.")
    .transform((value) => value.toLowerCase()),
  password: z.string().min(8, "Password minimal 8 karakter."),
  role: roleSchema,
  divisionId: z.string().uuid().optional().or(z.literal("")),
});

const updateUserSchema = userSchema.omit({ password: true }).extend({
  id: z.string().uuid("ID user tidak valid."),
});

const resetPasswordSchema = z.object({
  id: z.string().uuid("ID user tidak valid."),
  password: z.string().min(8, "Password minimal 8 karakter."),
});

function adminUsersPath(message: string, type: "success" | "error" = "success") {
  const params = new URLSearchParams({ [type]: message });
  return `/admin/users?${params.toString()}`;
}

function normalizeDivisionId(value: string | undefined) {
  return value && value !== "" ? value : null;
}

function isUniqueError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

export async function createDivisionAction(formData: FormData) {
  await requireAdmin();
  const parsed = divisionSchema.safeParse({
    name: formData.get("name"),
  });

  if (!parsed.success) {
    redirect(adminUsersPath(parsed.error.issues[0]?.message ?? "Data divisi tidak valid.", "error"));
  }

  try {
    await insertDivision(parsed.data.name);
  } catch (error) {
    if (isUniqueError(error)) {
      redirect(adminUsersPath("Nama divisi sudah dipakai.", "error"));
    }

    throw error;
  }

  revalidatePath("/admin/users");
  redirect(adminUsersPath("Divisi berhasil ditambahkan."));
}

export async function updateDivisionAction(formData: FormData) {
  await requireAdmin();
  const parsed = updateDivisionSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
  });

  if (!parsed.success) {
    redirect(adminUsersPath(parsed.error.issues[0]?.message ?? "Data divisi tidak valid.", "error"));
  }

  try {
    await updateDivision(parsed.data);
  } catch (error) {
    if (isUniqueError(error)) {
      redirect(adminUsersPath("Nama divisi sudah dipakai.", "error"));
    }

    throw error;
  }

  revalidatePath("/admin/users");
  redirect(adminUsersPath("Divisi berhasil diperbarui."));
}

export async function createUserAction(formData: FormData) {
  await requireAdmin();
  const parsed = userSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    password: formData.get("password"),
    role: formData.get("role"),
    divisionId: formData.get("divisionId"),
  });

  if (!parsed.success) {
    redirect(adminUsersPath(parsed.error.issues[0]?.message ?? "Data user tidak valid.", "error"));
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  try {
    await insertUser({
      name: parsed.data.name,
      username: parsed.data.username,
      passwordHash,
      role: parsed.data.role,
      divisionId: normalizeDivisionId(parsed.data.divisionId),
    });
  } catch (error) {
    if (isUniqueError(error)) {
      redirect(adminUsersPath("Username sudah dipakai.", "error"));
    }

    throw error;
  }

  revalidatePath("/admin/users");
  redirect(adminUsersPath("User berhasil ditambahkan."));
}

export async function updateUserAction(formData: FormData) {
  const currentUser = await requireAdmin();
  const parsed = updateUserSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    username: formData.get("username"),
    role: formData.get("role"),
    divisionId: formData.get("divisionId"),
  });

  if (!parsed.success) {
    redirect(adminUsersPath(parsed.error.issues[0]?.message ?? "Data user tidak valid.", "error"));
  }

  if (parsed.data.id === currentUser.id && parsed.data.role !== "ADMIN") {
    redirect(adminUsersPath("Admin tidak bisa mengubah role dirinya sendiri menjadi USER.", "error"));
  }

  try {
    await updateUser({
      id: parsed.data.id,
      name: parsed.data.name,
      username: parsed.data.username,
      role: parsed.data.role,
      divisionId: normalizeDivisionId(parsed.data.divisionId),
    });
  } catch (error) {
    if (isUniqueError(error)) {
      redirect(adminUsersPath("Username sudah dipakai.", "error"));
    }

    throw error;
  }

  revalidatePath("/admin/users");
  redirect(adminUsersPath("User berhasil diperbarui."));
}

export async function resetUserPasswordAction(formData: FormData) {
  await requireAdmin();
  const parsed = resetPasswordSchema.safeParse({
    id: formData.get("id"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect(adminUsersPath(parsed.error.issues[0]?.message ?? "Password tidak valid.", "error"));
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await updateUserPassword({
    id: parsed.data.id,
    passwordHash,
  });

  revalidatePath("/admin/users");
  redirect(adminUsersPath("Password user berhasil direset."));
}
