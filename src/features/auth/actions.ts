"use server";

import { redirect } from "next/navigation";
import { clearSession } from "./session";
import { login } from "./service";

export type LoginFormState = {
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
