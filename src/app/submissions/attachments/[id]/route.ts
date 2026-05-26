import { readFile } from "fs/promises";
import { notFound } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { requireUser } from "@/features/auth/session";
import { findAttachmentForAccess } from "@/features/submissions/repository";
import { getEvidencePhotoPath } from "@/features/submissions/storage";

export const runtime = "nodejs";

type AttachmentRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: NextRequest, { params }: AttachmentRouteProps) {
  const user = await requireUser();
  const { id } = await params;
  const attachment = await findAttachmentForAccess({
    attachmentId: id,
    currentUserId: user.id,
    currentUserRole: user.role,
  });

  if (!attachment) {
    notFound();
  }

  const filePath = getEvidencePhotoPath(attachment.storedPath);
  const file = await readFile(filePath);

  return new NextResponse(file, {
    headers: {
      "Content-Type": attachment.contentType,
      "Content-Disposition": `inline; filename="${attachment.originalName}"`,
      "Cache-Control": "private, max-age=60",
    },
  });
}
