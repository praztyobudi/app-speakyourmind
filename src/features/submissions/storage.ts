import "server-only";

import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const allowedPhotoTypes = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

const maxPhotoSize = 1024 * 1024 * 5;
export const evidenceStorageRoot = path.join(process.cwd(), "storage", "fraud-evidence");

export type StoredEvidencePhoto = {
  originalName: string;
  storedPath: string;
  contentType: string;
  size: number;
};

export async function storeEvidencePhoto(file: File): Promise<StoredEvidencePhoto> {
  if (!allowedPhotoTypes.has(file.type)) {
    throw new Error("Foto bukti harus berupa JPG, PNG, atau WebP.");
  }

  if (file.size > maxPhotoSize) {
    throw new Error("Ukuran foto bukti maksimal 5 MB.");
  }

  const extension = allowedPhotoTypes.get(file.type)!;
  const directoryName = new Date().toISOString().slice(0, 7);
  const fileName = `${randomUUID()}${extension}`;
  const relativePath = path.join(directoryName, fileName);
  const targetDirectory = path.join(evidenceStorageRoot, directoryName);
  const targetPath = path.join(evidenceStorageRoot, relativePath);

  await mkdir(targetDirectory, { recursive: true });
  await writeFile(targetPath, Buffer.from(await file.arrayBuffer()));

  return {
    originalName: file.name,
    storedPath: relativePath,
    contentType: file.type,
    size: file.size,
  };
}

export function getEvidencePhotoPath(storedPath: string) {
  const resolvedRoot = path.resolve(evidenceStorageRoot);
  const resolvedFilePath = path.resolve(evidenceStorageRoot, storedPath);

  if (!resolvedFilePath.startsWith(resolvedRoot)) {
    throw new Error("Path foto bukti tidak valid.");
  }

  return resolvedFilePath;
}
