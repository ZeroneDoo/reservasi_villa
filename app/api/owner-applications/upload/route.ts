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

const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(["CUSTOMER", "OWNER"]);

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      throw new AppError("Pilih berkas foto atau PDF terlebih dahulu.", 400);
    }

    const extension = ALLOWED_MIME_TYPES[file.type];
    if (!extension) {
      throw new AppError(
        "Format berkas tidak didukung. Gunakan JPG, PNG, WEBP, AVIF, atau PDF.",
        400
      );
    }

    if (file.size > MAX_DOCUMENT_BYTES) {
      throw new AppError("Ukuran berkas dokumen maksimal 10 MB.", 400);
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "owner-documents"
    );
    await mkdir(uploadDir, { recursive: true });

    const uniqueName = `${user.id}-${Date.now()}-${crypto
      .randomBytes(4)
      .toString("hex")}${extension}`;
    const filePath = path.join(uploadDir, uniqueName);

    await writeFile(filePath, buffer);

    return NextResponse.json(
      {
        data: {
          fileUrl: `/uploads/owner-documents/${uniqueName}`,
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