import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/infrastructure/database/prisma";
import { requireAuth } from "@/lib/auth/session";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";
import { updateCustomerCredentialsSchema } from "@/lib/validation/customer-profile.schema";

export async function PATCH(req: NextRequest) {
  try {
    const sessionUser = await requireAuth(["CUSTOMER"]);
    const body = await req.json();
    const validated = updateCustomerCredentialsSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: {
        id: true,
        email: true,
        password: true,
      },
    });

    if (!user) {
      throw new AppError("Akun pengguna tidak ditemukan.", 404);
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      validated.currentPassword,
      user.password
    );

    if (!isCurrentPasswordValid) {
      throw new AppError("Kata sandi saat ini tidak sesuai.", 400);
    }

    const normalizedEmail = validated.email.trim().toLowerCase();
    const emailChanged = normalizedEmail !== user.email.toLowerCase();
    const passwordChanged = Boolean(validated.newPassword);

    if (!emailChanged && !passwordChanged) {
      throw new AppError(
        "Tidak ada perubahan pada alamat email maupun kata sandi.",
        400
      );
    }

    if (emailChanged) {
      const emailTaken = await prisma.user.findFirst({
        where: {
          email: normalizedEmail,
          id: { not: user.id },
        },
        select: { id: true },
      });

      if (emailTaken) {
        throw new AppError(
          "Alamat email tersebut sudah digunakan akun lain.",
          409
        );
      }
    }

    const nextPasswordHash = validated.newPassword
      ? await bcrypt.hash(validated.newPassword, 10)
      : undefined;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(emailChanged ? { email: normalizedEmail } : {}),
        ...(nextPasswordHash ? { password: nextPasswordHash } : {}),
      },
    });

    return NextResponse.json({
      data: {
        email: normalizedEmail,
        emailChanged,
        passwordChanged,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}