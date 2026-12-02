import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { surveyService } from "@/data/container";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const owner = await requireAuth(["OWNER"]);
    const { id } = await params;

    const updated = await surveyService.reviewSurvey({
      surveyId: id,
      ownerId: owner.id,
      decision: "APPROVED",
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}