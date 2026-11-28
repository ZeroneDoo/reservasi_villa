import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { villaService } from "@/data/container";
import { moderateVillaSchema } from "@/lib/validation/villa.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await requireAuth(["ADMIN"]);
    // Parameter slug di sini menerima ID villa untuk tindakan moderasi Admin
    const { slug: villaId } = await params;
    const body = await req.json();
    const validated = moderateVillaSchema.parse(body);

    const updated = await villaService.moderateVilla(
      villaId,
      validated.decision,
      validated.rejectionReason
    );

    return NextResponse.json({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}