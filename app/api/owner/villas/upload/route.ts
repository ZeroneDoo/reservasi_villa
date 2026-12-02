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
};

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: NextRequest) {
  try {
    await requireAuth(["OWNER"]);

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      throw new AppError("File gambar wajib dipilih.", 400);
    }

    const extension = ALLOWED_MIME_TYPES[file.type];
    if (!extension) {
      throw new AppError(
        "Format gambar tidak didukung. Gunakan JPG, PNG, WEBP, atau AVIF.",
        400
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new AppError("Ukuran maksimal setiap foto adalah 5 MB.", 400);
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "public", "uploads", "villas");
    await mkdir(uploadDir, { recursive: true });

    const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${extension}`;
    const filePath = path.join(uploadDir, uniqueName);

    await writeFile(filePath, buffer);

    return NextResponse.json(
      {
        data: {
          photoUrl: `/uploads/villas/${uniqueName}`,
          fileName: file.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}