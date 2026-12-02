import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { updateAdminUserStatusSchema } from "@/lib/validation/admin.schema";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAuth(["ADMIN"]);
    const { id } = await params;

    if (admin.id === id) {
      throw new AppError(
        "Anda tidak dapat mengubah status akun Administrator Anda sendiri.",
        400,
        "SELF_STATUS_CHANGE_FORBIDDEN"
      );
    }

    const body = await req.json();
    const validated = updateAdminUserStatusSchema.parse(body);

    const updated = await prisma.user.update({
      where: { id },
      data: { status: validated.status },
      select: { id: true, email: true, role: true, status: true },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}