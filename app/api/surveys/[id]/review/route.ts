import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { surveyService } from "@/data/container";
import { reviewSurveySchema } from "@/lib/validation/survey.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const owner = await requireAuth(["OWNER"]);
    const { id } = await params;
    const body = await req.json();
    const validated = reviewSurveySchema.parse(body);

    const updated = await surveyService.reviewSurvey({
      surveyId: id,
      ownerId: owner.id,
      decision: validated.decision,
      rejectionReason: validated.rejectionReason,
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}