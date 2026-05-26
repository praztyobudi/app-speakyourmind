"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/session";
import { createSubmission } from "./repository";
import { createSubmissionSchema } from "./schema";
import { storeEvidencePhoto } from "./storage";

export type CreateSubmissionState = {
  message?: string;
};

export async function createSubmissionAction(
  _state: CreateSubmissionState,
  formData: FormData,
): Promise<CreateSubmissionState> {
  const user = await requireUser();
  const parsed = createSubmissionSchema.safeParse({
    type: formData.get("type"),
    title: formData.get("title"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return {
      message: parsed.error.issues[0]?.message ?? "Data laporan tidak valid.",
    };
  }

  const evidencePhoto = formData.get("evidencePhoto");
  const hasEvidencePhoto =
    evidencePhoto instanceof File && evidencePhoto.name !== "" && evidencePhoto.size > 0;

  let attachment;

  if (hasEvidencePhoto && parsed.data.type !== "FRAUD") {
    return { message: "Foto bukti hanya boleh dilampirkan untuk laporan fraud." };
  }

  if (hasEvidencePhoto) {
    try {
      attachment = await storeEvidencePhoto(evidencePhoto);
    } catch (error) {
      return {
        message:
          error instanceof Error ? error.message : "Foto bukti tidak bisa disimpan.",
      };
    }
  }

  await createSubmission({
    userId: user.id,
    type: parsed.data.type,
    title: parsed.data.title,
    description: parsed.data.description,
    attachment,
  });

  redirect("/dashboard");
}
