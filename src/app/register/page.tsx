import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/session";
import { RegisterForm } from "@/features/auth/register-form";
import { findDivisionsForRegister } from "@/features/auth/repository";

export default async function RegisterPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  const divisions = await findDivisionsForRegister();

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8 space-y-2">
          <p className="text-sm font-semibold text-slate-500">Speak Your Mind</p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Daftar akun staff
          </h1>
          <p className="text-sm leading-6 text-slate-600">
            Akun baru otomatis dibuat sebagai user staff.
          </p>
        </div>
        <RegisterForm divisions={divisions} />
        <p className="mt-6 text-center text-sm text-slate-600">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-semibold text-slate-950 underline underline-offset-4"
          >
            Masuk
          </Link>
        </p>
      </section>
    </main>
  );
}
