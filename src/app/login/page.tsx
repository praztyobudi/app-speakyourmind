import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/login-form";
import { getCurrentUser } from "@/features/auth/session";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8 space-y-2">
          <p className="text-sm font-semibold text-slate-500">Speak Your Mind</p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Masuk ke aplikasi
          </h1>
          <p className="text-sm leading-6 text-slate-600">
            Gunakan akun karyawan untuk mengisi ide, kritik saran, atau laporan fraud.
          </p>
        </div>
        <LoginForm />
      </section>
    </main>
  );
}
