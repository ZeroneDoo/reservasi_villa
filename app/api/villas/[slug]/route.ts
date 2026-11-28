import { NextRequest, NextResponse } from "next/server";
import { villaService } from "@/data/container";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const villa = await villaService.getPublishedVillaBySlug(slug);

    return NextResponse.json({ data: villa });
  } catch (error) {
    return handleApiError(error);
  }
}