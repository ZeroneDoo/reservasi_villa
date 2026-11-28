import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { ownerVerificationService } from "@/data/container";
import { submitOwnerApplicationSchema } from "@/lib/validation/owner-application.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    const user = await requireAuth(["CUSTOMER", "OWNER", "ADMIN"]);

    if (user.role === "ADMIN") {
      const pendingList = await ownerVerificationService.getPendingApplications();
      return NextResponse.json({ data: pendingList });
    }

    const latest = await ownerVerificationService.getMyLatestApplication(user.id);
    return NextResponse.json({ data: latest });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(["CUSTOMER"]);
    const body = await req.json();
    const validated = submitOwnerApplicationSchema.parse(body);

    const created = await ownerVerificationService.submitApplication({
      ...validated,
      userId: user.id,
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}