import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { ownerVerificationService } from "@/data/container";
import { reviewOwnerApplicationSchema } from "@/lib/validation/owner-application.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAuth(["ADMIN"]);
    const { id } = await params;
    const body = await req.json();
    const validated = reviewOwnerApplicationSchema.parse(body);

    const updated = await ownerVerificationService.reviewApplication({
      applicationId: id,
      adminId: admin.id,
      decision: validated.decision,
      rejectionReason: validated.rejectionReason,
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}