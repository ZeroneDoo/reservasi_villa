import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);

    const applications = await prisma.ownerApplication.findMany({
      include: {
        applicant: {
          select: {
            id: true,
            email: true,
            role: true,
            status: true,
            profile: { select: { fullName: true, phoneNumber: true } },
          },
        },
        documents: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ data: applications });
  } catch (error) {
    return handleApiError(error);
  }
}