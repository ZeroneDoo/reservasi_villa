import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { villaService } from "@/data/container";
import { createVillaSchema, villaFilterQuerySchema } from "@/lib/validation/villa.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET(req: NextRequest) {
  try {
    const rawParams = Object.fromEntries(req.nextUrl.searchParams.entries());
    const filters = villaFilterQuerySchema.parse(rawParams);

    const villas = await villaService.getPublishedVillas(filters);
    return NextResponse.json({ data: villas });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const owner = await requireAuth(["OWNER"]);
    const body = await req.json();
    const validated = createVillaSchema.parse(body);

    const villa = await villaService.createVilla({
      ...validated,
      ownerId: owner.id,
    });

    return NextResponse.json({ data: villa }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}