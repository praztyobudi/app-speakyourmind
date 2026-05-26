"use client";

import { useActionState, useState } from "react";
import { createSubmissionAction } from "./actions";

export function SubmissionForm() {
  const [state, formAction, pending] = useActionState(createSubmissionAction, {});
  const [selectedType, setSelectedType] = useState("IDEA");

  return (
    <form action={formAction} className="space-y-5" encType="multipart/form-data">
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700" htmlFor="type">
          Jenis
        </label>
        <select
          id="type"
          name="type"
          required
          className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
          defaultValue="IDEA"
          onChange={(event) => setSelectedType(event.target.value)}
        >
          <option value="IDEA">Ide</option>
          <option value="FEEDBACK">Kritik dan Saran</option>
          <option value="FRAUD">Fraud</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700" htmlFor="title">
          Judul
        </label>
        <input
          id="title"
          name="title"
          required
          maxLength={160}
          className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
          placeholder="Contoh: Ide perbaikan proses approval"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700" htmlFor="description">
          Deskripsi
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={8}
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-sm text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
          placeholder="Tuliskan detail laporan dengan jelas."
        />
      </div>

      {selectedType === "FRAUD" ? (
        <div className="space-y-2">
          <label
            className="text-sm font-medium text-slate-700"
            htmlFor="evidencePhoto"
          >
            Foto bukti
          </label>
          <input
            id="evidencePhoto"
            name="evidencePhoto"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 file:mr-4 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
          />
          <p className="text-xs leading-5 text-slate-500">
            Format JPG, PNG, atau WebP. Maksimal 5 MB.
          </p>
        </div>
      ) : null}

      {state.message ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="h-11 rounded-md bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? "Menyimpan..." : "Kirim laporan"}
      </button>
    </form>
  );
}
