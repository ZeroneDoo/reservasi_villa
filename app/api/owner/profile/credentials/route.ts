import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";

const credentialsSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Kata sandi saat ini wajib diisi untuk verifikasi."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Format alamat email tidak valid."),
    newPassword: z.string().optional().default(""),
    confirmNewPassword: z.string().optional().default(""),
  })
.superRefine((val, ctx) => {
    if (val.newPassword.length > 0) {
      if (val.newPassword.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["newPassword"],
          message: "Kata sandi baru minimal 8 karakter.",
        });
      }
      if (val.newPassword.length > 72) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["newPassword"],
          message: "Kata sandi baru maksimal 72 karakter.",
        });
      }
      if (!/[A-Za-z]/.test(val.newPassword) || !/[0-9]/.test(val.newPassword)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["newPassword"],
          message: "Kata sandi baru harus mengandung kombinasi huruf dan angka.",
        });
      }
      if (val.newPassword !== val.confirmNewPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["confirmNewPassword"],
          message: "Konfirmasi kata sandi baru tidak cocok.",
        });
      }
    }
  });

export async function PATCH(req: NextRequest) {
  try {
    const authUser = await requireAuth(["OWNER", "CUSTOMER"]);
    const body = await req.json();

    const parsed = credentialsSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Data kredensial tidak valid.",
        400,
        "VALIDATION_ERROR"
      );
    }

    const { currentPassword, email, newPassword } = parsed.data;

    const existingUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: {
        id: true,
        email: true,
        password: true,
      },
    });

    if (!existingUser) {
      throw new AppError("Akun pengguna tidak ditemukan.", 404, "NOT_FOUND");
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      existingUser.password
    );
    if (!isPasswordValid) {
      throw new AppError(
        "Kata sandi saat ini yang Anda masukkan salah.",
        401,
        "INVALID_CURRENT_PASSWORD"
      );
    }

    const isEmailChanged = email !== existingUser.email.toLowerCase();
    const isPasswordChanged = newPassword.length > 0;

    if (!isEmailChanged && !isPasswordChanged) {
      throw new AppError(
        "Tidak ada perubahan email maupun kata sandi yang disimpan.",
        400,
        "NO_CHANGES"
      );
    }

    if (isEmailChanged) {
      const emailOwner = await prisma.user.findUnique({
        where: { email },
        select: { id: true },
      });
      if (emailOwner && emailOwner.id !== existingUser.id) {
        throw new AppError(
          "Alamat email tersebut sudah digunakan oleh akun lain.",
          409,
          "EMAIL_ALREADY_IN_USE"
        );
      }
    }

    const updateData: { email?: string; password?: string } = {};
    if (isEmailChanged) {
      updateData.email = email;
    }
    if (isPasswordChanged) {
      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: existingUser.id },
      data: updateData,
      select: {
        id: true,
        email: true,
      },
    });

    return NextResponse.json({
      data: {
        email: updatedUser.email,
        emailChanged: isEmailChanged,
        passwordChanged: isPasswordChanged,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}