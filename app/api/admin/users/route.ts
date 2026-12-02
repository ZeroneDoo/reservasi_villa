import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);

    const users = await prisma.user.findMany({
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
          },
        },
        _count: {
          select: {
            villas: true,
            reservations: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data: users });
  } catch (error) {
    return handleApiError(error);
  }
}