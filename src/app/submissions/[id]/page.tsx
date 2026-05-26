import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/features/auth/session";
import {
  findSubmissionAttachments,
  findSubmissionById,
} from "@/features/submissions/repository";
import {
  submissionStatusLabels,
  submissionTypeLabels,
} from "@/features/submissions/schema";

type SubmissionDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "full",
  timeStyle: "short",
});

export default async function SubmissionDetailPage({
  params,
}: SubmissionDetailPageProps) {
  const user = await requireUser();
  const { id } = await params;
  const submission = await findSubmissionById({
    id,
    currentUserId: user.id,
    currentUserRole: user.role,
  });

  if (!submission) {
    notFound();
  }

  const attachments = await findSubmissionAttachments({
    submissionId: submission.id,
    currentUserId: user.id,
    currentUserRole: user.role,
  });

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <section className="mx-auto max-w-3xl">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-950"
        >
          <ArrowLeft className="size-4" />
          Kembali
        </Link>

        <article className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                {submissionTypeLabels[submission.type]}
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                {submission.title}
              </h1>
            </div>
            <span className="w-fit rounded-md border border-slate-200 bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
              {submissionStatusLabels[submission.status]}
            </span>
          </div>

          <dl className="mb-8 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-medium text-slate-500">Pengirim</dt>
              <dd className="mt-1 text-slate-950">
                {submission.userName} ({submission.username})
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">Tanggal kirim</dt>
              <dd className="mt-1 text-slate-950">
                {dateFormatter.format(submission.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">Divisi</dt>
              <dd className="mt-1 text-slate-950">
                {submission.divisionName ?? "-"}
              </dd>
            </div>
          </dl>

          <div className="border-b border-slate-200 pb-8">
            <h2 className="mb-3 font-semibold text-slate-950">Deskripsi</h2>
            <p className="whitespace-pre-line text-sm leading-7 text-slate-700">
              {submission.description}
            </p>
          </div>

          {submission.type === "FRAUD" ? (
            <div className="pt-8">
              <h2 className="mb-3 font-semibold text-slate-950">Foto bukti</h2>
              {attachments.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {attachments.map((attachment) => (
                    <a
                      key={attachment.id}
                      href={`/submissions/attachments/${attachment.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="block overflow-hidden rounded-lg border border-slate-200 bg-slate-50 transition hover:border-slate-400"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/submissions/attachments/${attachment.id}`}
                        alt={attachment.originalName}
                        className="aspect-video w-full object-cover"
                      />
                      <div className="px-3 py-2 text-sm font-medium text-slate-700">
                        {attachment.originalName}
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-600">
                  Tidak ada foto bukti yang dilampirkan.
                </p>
              )}
            </div>
          ) : null}
        </article>
      </section>
    </main>
  );
}
