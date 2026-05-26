import Link from "next/link";
import { FileText, LogOut, Plus, Users } from "lucide-react";
import { logoutAction } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/session";
import {
  findDivisionsForFilter,
  findSubmissions,
  findUsersForFilter,
} from "@/features/submissions/repository";
import {
  submissionStatusLabels,
  submissionTypeLabels,
} from "@/features/submissions/schema";

type DashboardPageProps = {
  searchParams: Promise<{
    userId?: string;
    divisionId?: string;
  }>;
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const user = await requireUser();
  const params = await searchParams;
  const selectedUserId = user.role === "ADMIN" ? params.userId : undefined;
  const selectedDivisionId =
    user.role === "ADMIN" ? params.divisionId : undefined;
  const [submissions, users, divisions] = await Promise.all([
    findSubmissions({
      currentUserId: user.id,
      currentUserRole: user.role,
      selectedUserId,
      selectedDivisionId,
    }),
    user.role === "ADMIN" ? findUsersForFilter() : Promise.resolve([]),
    user.role === "ADMIN" ? findDivisionsForFilter() : Promise.resolve([]),
  ]);

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">Speak Your Mind</p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
              Riwayat pengisian
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {user.role === "ADMIN" ? (
              <Link
                href="/admin/users"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <Users className="size-4" />
                Kelola user
              </Link>
            ) : null}
            <Link
              href="/submissions/new"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Plus className="size-4" />
              Buat laporan
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="size-4" />
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5">
          <div>
            <p className="text-sm text-slate-500">Login sebagai</p>
            <p className="font-semibold text-slate-950">
              {user.name} <span className="text-slate-500">({user.role})</span>
            </p>
          </div>

          {user.role === "ADMIN" ? (
            <form className="grid gap-2 sm:grid-cols-[auto_180px_auto_260px_auto] sm:items-center">
              <label
                className="text-sm font-medium text-slate-700"
                htmlFor="divisionId"
              >
                Divisi
              </label>
              <select
                id="divisionId"
                name="divisionId"
                defaultValue={selectedDivisionId ?? ""}
                className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950"
              >
                <option value="">Semua divisi</option>
                {divisions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <label className="text-sm font-medium text-slate-700" htmlFor="userId">
                User
              </label>
              <select
                id="userId"
                name="userId"
                defaultValue={selectedUserId ?? ""}
                className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950"
              >
                <option value="">Semua user</option>
                {users.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {item.username}
                    {item.divisionName ? ` (${item.divisionName})` : ""}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="h-10 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Terapkan
              </button>
            </form>
          ) : null}
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          {submissions.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <FileText className="size-10 text-slate-400" />
              <div>
                <h2 className="font-semibold text-slate-950">Belum ada riwayat</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Laporan yang dikirim akan muncul di halaman ini.
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-100 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Judul</th>
                    <th className="px-4 py-3 font-semibold">Jenis</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Pengirim</th>
                    <th className="px-4 py-3 font-semibold">Divisi</th>
                    <th className="px-4 py-3 font-semibold">Tanggal</th>
                    <th className="px-4 py-3 font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {submissions.map((submission) => (
                    <tr key={submission.id} className="align-top">
                      <td className="px-4 py-4 font-medium text-slate-950">
                        {submission.title}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {submissionTypeLabels[submission.type]}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {submissionStatusLabels[submission.status]}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {submission.userName}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {submission.divisionName ?? "-"}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {dateFormatter.format(submission.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <Link
                          href={`/submissions/${submission.id}`}
                          className="font-semibold text-slate-950 underline underline-offset-4"
                        >
                          Detail
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
