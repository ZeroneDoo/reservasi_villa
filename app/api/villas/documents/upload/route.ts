import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireAuth } from "@/lib/auth/session";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "application/pdf": ".pdf",
};

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(["OWNER", "ADMIN"]);

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File) || file.size === 0) {
      throw new AppError("Berkas dokumen akta atau legalitas wajib dipilih.", 400);
    }

    const extension = ALLOWED_MIME_TYPES[file.type];
    if (!extension) {
      throw new AppError(
        "Format berkas tidak didukung. Gunakan JPG, PNG, WEBP, AVIF, atau PDF.",
        400
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new AppError("Ukuran berkas dokumen maksimal 8 MB.", 400);
    }

    const uploadDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "villa-documents"
    );
    await mkdir(uploadDir, { recursive: true });

    const safeFileName = `${user.id}-${Date.now()}-${crypto
      .randomBytes(4)
      .toString("hex")}${extension}`;
    const targetPath = path.join(uploadDir, safeFileName);

    const bytes = await file.arrayBuffer();
    await writeFile(targetPath, Buffer.from(bytes));

    return NextResponse.json(
      {
        data: {
          fileUrl: `/uploads/villa-documents/${safeFileName}`,
          fileName: file.name,
          mimeType: file.type,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}