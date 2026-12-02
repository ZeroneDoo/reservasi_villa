import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";

const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Nama tampilan minimal 3 karakter.")
    .max(100, "Nama tampilan maksimal 100 karakter."),
  phoneNumber: z
    .string()
    .trim()
    .max(25, "Nomor telepon maksimal 25 karakter.")
    .regex(
      /^[0-9+\-\s()]*$/,
      "Nomor telepon hanya boleh berisi angka, spasi, +, atau tanda hubung."
    )
    .optional()
    .nullable(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional().nullable(),
  avatar: z.string().trim().max(500).optional().nullable(),
});

export async function GET() {
  try {
    const authUser = await requireAuth(["OWNER", "CUSTOMER"]);

    const [user, latestApplication] = await Promise.all([
      prisma.user.findUnique({
        where: { id: authUser.id },
        select: {
          id: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          profile: {
            select: {
              id: true,
              fullName: true,
              phoneNumber: true,
              gender: true,
              avatar: true,
              updatedAt: true,
            },
          },
        },
      }),
      prisma.ownerApplication.findFirst({
        where: { userId: authUser.id },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          fullName: true,
          identityNumber: true,
          status: true,
          verifiedAt: true,
          rejectionReason: true,
          _count: {
            select: { documents: true },
          },
        },
      }),
    ]);

    if (!user) {
      throw new AppError("Data pengguna tidak ditemukan.", 404, "NOT_FOUND");
    }

    return NextResponse.json({
      data: {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
        profile: {
          fullName: user.profile?.fullName ?? user.email.split("@")[0],
          phoneNumber: user.profile?.phoneNumber ?? null,
          gender: user.profile?.gender ?? null,
          avatar: user.profile?.avatar ?? null,
          updatedAt: user.profile?.updatedAt ?? null,
        },
        kyc: latestApplication
          ? {
              id: latestApplication.id,
              legalFullName: latestApplication.fullName,
              identityNumber: latestApplication.identityNumber,
              status: latestApplication.status,
              verifiedAt: latestApplication.verifiedAt,
              rejectionReason: latestApplication.rejectionReason,
              documentsCount: latestApplication._count.documents,
            }
          : null,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authUser = await requireAuth(["OWNER", "CUSTOMER"]);
    const body = await req.json();

    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message || "Data profil tidak valid.",
        400,
        "VALIDATION_ERROR"
      );
    }

    const { fullName, phoneNumber, gender, avatar } = parsed.data;
    const normalizedPhone =
      phoneNumber && phoneNumber.trim().length > 0 ? phoneNumber.trim() : null;
    const normalizedAvatar =
      avatar && avatar.trim().length > 0 ? avatar.trim() : null;

    const updatedProfile = await prisma.userProfile.upsert({
      where: { userId: authUser.id },
      update: {
        fullName,
        phoneNumber: normalizedPhone,
        gender: gender ?? null,
        avatar: normalizedAvatar,
      },
      create: {
        userId: authUser.id,
        fullName,
        phoneNumber: normalizedPhone,
        gender: gender ?? null,
        avatar: normalizedAvatar,
      },
    });

    return NextResponse.json({
      data: {
        fullName: updatedProfile.fullName,
        phoneNumber: updatedProfile.phoneNumber,
        gender: updatedProfile.gender,
        avatar: updatedProfile.avatar,
        updatedAt: updatedProfile.updatedAt,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}