import { z } from "zod";

export const submissionTypeLabels = {
  IDEA: "Ide",
  FEEDBACK: "Kritik dan Saran",
  FRAUD: "Fraud",
} as const;

export const submissionStatusLabels = {
  OPEN: "Baru",
  IN_REVIEW: "Ditinjau",
  RESOLVED: "Selesai",
  CLOSED: "Ditutup",
} as const;

export const createSubmissionSchema = z.object({
  type: z.enum(["IDEA", "FEEDBACK", "FRAUD"], {
    message: "Pilih jenis laporan yang benar.",
  }),
  title: z.string().trim().min(3, "Judul minimal 3 karakter.").max(160),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter."),
});
