import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/features/auth/session";
import { SubmissionForm } from "@/features/submissions/submission-form";

export default async function NewSubmissionPage() {
  await requireUser();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <section className="mx-auto max-w-2xl">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-950"
        >
          <ArrowLeft className="size-4" />
          Kembali
        </Link>

        <div className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
              Buat laporan baru
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Pilih jenis laporan, lalu tuliskan detailnya dengan jelas.
            </p>
          </div>
          <SubmissionForm />
        </div>
      </section>
    </main>
  );
}
