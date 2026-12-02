import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { updateAdminVoucherStatusSchema } from "@/lib/validation/admin.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth(["ADMIN"]);
    const { id } = await params;
    const body = await req.json();
    const validated = updateAdminVoucherStatusSchema.parse(body);

    const updated = await prisma.voucher.update({
      where: { id },
      data: { status: validated.status },
      select: { id: true, code: true, status: true },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}