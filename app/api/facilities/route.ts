import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    const facilities = await prisma.facility.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ data: facilities });
  } catch (error) {
    return handleApiError(error);
  }
}