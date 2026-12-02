import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    const owner = await requireAuth(["OWNER"]);

    const surveys = await prisma.surveyRequest.findMany({
      where: { villa: { ownerId: owner.id } },
      include: {
        villa: {
          select: {
            id: true,
            name: true,
            slug: true,
            address: true,
          },
        },
        customer: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                fullName: true,
                phoneNumber: true,
              },
            },
          },
        },
      },
      orderBy: [{ surveyDate: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ data: surveys });
  } catch (error) {
    return handleApiError(error);
  }
}