import Link from "next/link";
import { ArrowLeft, Building2, KeyRound, Save, UserPlus, Users } from "lucide-react";
import { requireAdmin } from "@/features/auth/session";
import {
  createDivisionAction,
  createUserAction,
  resetUserPasswordAction,
  updateDivisionAction,
  updateUserAction,
} from "@/features/admin/actions";
import {
  findAdminDivisions,
  findAdminUsers,
} from "@/features/admin/repository";

type AdminUsersPageProps = {
  searchParams: Promise<{
    success?: string;
    error?: string;
  }>;
};

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps) {
  await requireAdmin();
  const params = await searchParams;
  const [users, divisions] = await Promise.all([
    findAdminUsers(),
    findAdminDivisions(),
  ]);

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-950"
            >
              <ArrowLeft className="size-4" />
              Kembali
            </Link>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
              Manajemen user dan divisi
            </h1>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8">
        {params.success ? (
          <p className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {params.success}
          </p>
        ) : null}

        {params.error ? (
          <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {params.error}
          </p>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <Building2 className="size-5 text-slate-500" />
              <h2 className="font-semibold text-slate-950">Tambah divisi</h2>
            </div>
            <form action={createDivisionAction} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="divisionName">
                  Nama divisi
                </label>
                <input
                  id="divisionName"
                  name="name"
                  required
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                  placeholder="Contoh: Legal"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <Save className="size-4" />
                Simpan divisi
              </button>
            </form>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <UserPlus className="size-5 text-slate-500" />
              <h2 className="font-semibold text-slate-950">Tambah user</h2>
            </div>
            <form
              action={createUserAction}
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="name">
                  Nama
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                  placeholder="Nama karyawan"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="username">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  required
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                  placeholder="contoh: budi01"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="password">
                  Password awal
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                  placeholder="Minimal 8 karakter"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="role">
                  Role
                </label>
                <select
                  id="role"
                  name="role"
                  defaultValue="USER"
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950"
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="divisionId">
                  Divisi
                </label>
                <select
                  id="divisionId"
                  name="divisionId"
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950"
                >
                  <option value="">Tanpa divisi</option>
                  {divisions.map((division) => (
                    <option key={division.id} value={division.id}>
                      {division.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <UserPlus className="size-4" />
                  Tambah user
                </button>
              </div>
            </form>
          </section>
        </div>

        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="flex items-center gap-2 font-semibold text-slate-950">
              <Building2 className="size-5 text-slate-500" />
              Daftar divisi
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nama divisi</th>
                  <th className="px-4 py-3 font-semibold">Jumlah user</th>
                  <th className="px-4 py-3 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {divisions.map((division) => (
                  <tr key={division.id}>
                    <td className="px-4 py-4">
                      <form
                        id={`division-${division.id}`}
                        action={updateDivisionAction}
                      >
                        <input type="hidden" name="id" value={division.id} />
                        <input
                          name="name"
                          defaultValue={division.name}
                          className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                        />
                      </form>
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {division.userCount}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="submit"
                        form={`division-${division.id}`}
                        className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                      >
                        <Save className="size-4" />
                        Simpan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="flex items-center gap-2 font-semibold text-slate-950">
              <Users className="size-5 text-slate-500" />
              Daftar user
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nama</th>
                  <th className="px-4 py-3 font-semibold">Username</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Divisi</th>
                  <th className="px-4 py-3 font-semibold">Aksi</th>
                  <th className="px-4 py-3 font-semibold">Reset password</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="px-4 py-4">
                      <form id={`user-${item.id}`} action={updateUserAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <input
                          name="name"
                          defaultValue={item.name}
                          className="h-10 w-56 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                        />
                      </form>
                    </td>
                    <td className="px-4 py-4">
                      <input
                        form={`user-${item.id}`}
                        name="username"
                        defaultValue={item.username}
                        className="h-10 w-44 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <select
                        form={`user-${item.id}`}
                        name="role"
                        defaultValue={item.role}
                        className="h-10 w-32 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950"
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        form={`user-${item.id}`}
                        name="divisionId"
                        defaultValue={item.divisionId ?? ""}
                        className="h-10 w-44 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950"
                      >
                        <option value="">Tanpa divisi</option>
                        {divisions.map((division) => (
                          <option key={division.id} value={division.id}>
                            {division.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="submit"
                        form={`user-${item.id}`}
                        className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                      >
                        <Save className="size-4" />
                        Simpan
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <form action={resetUserPasswordAction} className="flex gap-2">
                        <input type="hidden" name="id" value={item.id} />
                        <input
                          name="password"
                          type="password"
                          minLength={8}
                          required
                          className="h-9 w-40 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                          placeholder="Password baru"
                        />
                        <button
                          type="submit"
                          className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          <KeyRound className="size-4" />
                          Reset
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}
