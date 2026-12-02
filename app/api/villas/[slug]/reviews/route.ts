import { NextRequest, NextResponse } from "next/server";
import { reviewService } from "@/data/container";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const summary = await reviewService.getVillaReviewsBySlug(slug);
    return NextResponse.json({ data: summary });
  } catch (error) {
    return handleApiError(error);
  }
}