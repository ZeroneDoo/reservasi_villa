import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { requireAuth } from "@/lib/auth/session";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";
import { updateCustomerProfileSchema } from "@/lib/validation/customer-profile.schema";

export async function GET() {
  try {
    const sessionUser = await requireAuth(["CUSTOMER"]);

    const user = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        profile: {
          select: {
            fullName: true,
            phoneNumber: true,
            gender: true,
            avatar: true,
          },
        },
        ownerApplications: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            reservations: true,
            surveyRequests: true,
            reviews: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError("Akun pengguna tidak ditemukan.", 404);
    }

    return NextResponse.json({
      data: {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt.toISOString(),
        profile: {
          fullName: user.profile?.fullName ?? user.email.split("@")[0],
          phoneNumber: user.profile?.phoneNumber ?? null,
          gender: user.profile?.gender ?? null,
          avatar: user.profile?.avatar ?? null,
        },
        stats: {
          reservationsCount: user._count.reservations,
          surveysCount: user._count.surveyRequests,
          reviewsCount: user._count.reviews,
        },
        latestOwnerApplication: user.ownerApplications[0]
          ? {
              id: user.ownerApplications[0].id,
              status: user.ownerApplications[0].status,
              createdAt: user.ownerApplications[0].createdAt.toISOString(),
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
    const sessionUser = await requireAuth(["CUSTOMER"]);
    const body = await req.json();
    const validated = updateCustomerProfileSchema.parse(body);

    const fallbackName =
      validated.fullName ||
      // sessionUser.name?.trim() ||
      sessionUser.email?.split("@")[0] ||
      "Customer";

    const updatedProfile = await prisma.userProfile.upsert({
      where: { userId: sessionUser.id },
      create: {
        userId: sessionUser.id,
        fullName: fallbackName,
        phoneNumber: validated.phoneNumber ?? null,
        gender: validated.gender ?? null,
        avatar: validated.avatar ?? null,
      },
      update: {
        ...(validated.fullName !== undefined
          ? { fullName: validated.fullName }
          : {}),
        ...(validated.phoneNumber !== undefined
          ? { phoneNumber: validated.phoneNumber }
          : {}),
        ...(validated.gender !== undefined
          ? { gender: validated.gender }
          : {}),
        ...(validated.avatar !== undefined
          ? { avatar: validated.avatar }
          : {}),
      },
      select: {
        fullName: true,
        phoneNumber: true,
        gender: true,
        avatar: true,
      },
    });

    return NextResponse.json({
      data: updatedProfile,
    });
  } catch (error) {
    return handleApiError(error);
  }
}