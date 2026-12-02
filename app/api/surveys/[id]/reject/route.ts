import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/session";
import { surveyService } from "@/data/container";
import { handleApiError } from "@/lib/errors/handle-api-error";

const rejectSurveySchema = z.object({
  rejectionReason: z
    .string()
    .trim()
    .min(5, "Alasan penolakan survey minimal 5 karakter."),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const owner = await requireAuth(["OWNER"]);
    const { id } = await params;
    const body = await req.json();
    const { rejectionReason } = rejectSurveySchema.parse(body);

    const updated = await surveyService.reviewSurvey({
      surveyId: id,
      ownerId: owner.id,
      decision: "REJECTED",
      rejectionReason,
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}