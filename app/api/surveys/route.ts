import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { surveyService } from "@/data/container";
import { createSurveySchema } from "@/lib/validation/survey.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    const user = await requireAuth(["CUSTOMER"]);
    const surveys = await surveyService.getUserSurveys(user.id);
    return NextResponse.json({ data: surveys });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(["CUSTOMER"]);
    const body = await req.json();
    const validated = createSurveySchema.parse(body);

    const survey = await surveyService.requestSurvey({
      ...validated,
      userId: user.id,
    });

    return NextResponse.json({ data: survey }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}