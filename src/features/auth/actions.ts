"use server";

import { redirect } from "next/navigation";
import { clearSession } from "./session";
import { login, register } from "./service";

export type LoginFormState = {
  message?: string;
};

export type RegisterFormState = {
  message?: string;
};

export async function loginAction(
  _state: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const result = await login({
    username: formData.get("username"),
    password: formData.get("password"),
  });

  if (!result.ok) {
    return { message: result.message };
  }

  redirect("/dashboard");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}

export async function registerAction(
  _state: RegisterFormState,
  formData: FormData,
): Promise<RegisterFormState> {
  const result = await register({
    name: formData.get("name"),
    username: formData.get("username"),
    password: formData.get("password"),
    divisionId: formData.get("divisionId"),
    registerCode: formData.get("registerCode"),
  });

  if (!result.ok) {
    return { message: result.message };
  }

  redirect("/dashboard");
}
