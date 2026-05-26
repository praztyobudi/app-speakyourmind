import "server-only";

import { and, desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  divisions,
  submissionAttachments,
  submissions,
  users,
  type SubmissionType,
  type UserRole,
} from "@/db/schema";

export async function createSubmission(input: {
  userId: string;
  type: SubmissionType;
  title: string;
  description: string;
  attachment?: {
    originalName: string;
    storedPath: string;
    contentType: string;
    size: number;
  };
}) {
  await db.transaction(async (tx) => {
    const [submission] = await tx
      .insert(submissions)
      .values({
        userId: input.userId,
        type: input.type,
        title: input.title,
        description: input.description,
      })
      .returning({ id: submissions.id });

    if (input.attachment) {
      await tx.insert(submissionAttachments).values({
        submissionId: submission.id,
        ...input.attachment,
      });
    }
  });
}

export async function findSubmissions(input: {
  currentUserId: string;
  currentUserRole: UserRole;
  selectedUserId?: string;
  selectedDivisionId?: string;
}) {
  const filters: SQL[] = [];

  if (input.currentUserRole === "ADMIN") {
    if (input.selectedUserId) {
      filters.push(eq(submissions.userId, input.selectedUserId));
    }

    if (input.selectedDivisionId) {
      filters.push(eq(users.divisionId, input.selectedDivisionId));
    }
  } else {
    filters.push(eq(submissions.userId, input.currentUserId));
  }

  return db
    .select({
      id: submissions.id,
      type: submissions.type,
      title: submissions.title,
      description: submissions.description,
      status: submissions.status,
      createdAt: submissions.createdAt,
      userName: users.name,
      username: users.username,
      divisionName: divisions.name,
    })
    .from(submissions)
    .innerJoin(users, eq(submissions.userId, users.id))
    .leftJoin(divisions, eq(users.divisionId, divisions.id))
    .where(filters.length > 0 ? and(...filters) : undefined)
    .orderBy(desc(submissions.createdAt));
}

export async function findSubmissionById(input: {
  id: string;
  currentUserId: string;
  currentUserRole: UserRole;
}) {
  const rows = await db
    .select({
      id: submissions.id,
      type: submissions.type,
      title: submissions.title,
      description: submissions.description,
      status: submissions.status,
      createdAt: submissions.createdAt,
      userId: submissions.userId,
      userName: users.name,
      username: users.username,
      divisionName: divisions.name,
    })
    .from(submissions)
    .innerJoin(users, eq(submissions.userId, users.id))
    .leftJoin(divisions, eq(users.divisionId, divisions.id))
    .where(
      input.currentUserRole === "ADMIN"
        ? eq(submissions.id, input.id)
        : and(eq(submissions.id, input.id), eq(submissions.userId, input.currentUserId)),
    )
    .limit(1);

  return rows[0] ?? null;
}

export async function findSubmissionAttachments(input: {
  submissionId: string;
  currentUserId: string;
  currentUserRole: UserRole;
}) {
  return db
    .select({
      id: submissionAttachments.id,
      originalName: submissionAttachments.originalName,
      contentType: submissionAttachments.contentType,
      size: submissionAttachments.size,
    })
    .from(submissionAttachments)
    .innerJoin(submissions, eq(submissionAttachments.submissionId, submissions.id))
    .where(
      input.currentUserRole === "ADMIN"
        ? eq(submissionAttachments.submissionId, input.submissionId)
        : and(
            eq(submissionAttachments.submissionId, input.submissionId),
            eq(submissions.userId, input.currentUserId),
          ),
    )
    .orderBy(submissionAttachments.createdAt);
}

export async function findAttachmentForAccess(input: {
  attachmentId: string;
  currentUserId: string;
  currentUserRole: UserRole;
}) {
  const rows = await db
    .select({
      id: submissionAttachments.id,
      originalName: submissionAttachments.originalName,
      storedPath: submissionAttachments.storedPath,
      contentType: submissionAttachments.contentType,
      userId: submissions.userId,
    })
    .from(submissionAttachments)
    .innerJoin(submissions, eq(submissionAttachments.submissionId, submissions.id))
    .where(
      input.currentUserRole === "ADMIN"
        ? eq(submissionAttachments.id, input.attachmentId)
        : and(
            eq(submissionAttachments.id, input.attachmentId),
            eq(submissions.userId, input.currentUserId),
          ),
    )
    .limit(1);

  return rows[0] ?? null;
}

export async function findUsersForFilter() {
  return db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      divisionName: divisions.name,
    })
    .from(users)
    .leftJoin(divisions, eq(users.divisionId, divisions.id))
    .orderBy(users.name);
}

export async function findDivisionsForFilter() {
  return db
    .select({
      id: divisions.id,
      name: divisions.name,
    })
    .from(divisions)
    .orderBy(divisions.name);
}
