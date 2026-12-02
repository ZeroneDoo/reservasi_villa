import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { AppError } from "./app-error";

export function handleApiError(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
  ) {
    throw error;
  }

  if (error instanceof AppError) {
    return NextResponse.json(
      { message: error.message, code: error.code },
      { status: error.statusCode }
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        message: "Validasi input gagal.",
        errors: z.treeifyError(error),
      },
      { status: 422 }
    );
  }

  if (error instanceof PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { message: "Data duplikat terdeteksi pada field unik." },
        { status: 409 }
      );
    }
    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Data yang diminta tidak ditemukan." },
        { status: 404 }
      );
    }
  }

  console.error("[UNHANDLED_API_ERROR]", error);
  return NextResponse.json(
    { message: "Terjadi kesalahan internal pada server." },
    { status: 500 }
  );
}