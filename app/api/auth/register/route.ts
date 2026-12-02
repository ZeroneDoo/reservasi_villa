import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/data/container";
import { registerSchema } from "@/lib/validation/auth.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = registerSchema.parse(body);

    const user = await authService.registerCustomer({
      fullName: validated.fullName,
      email: validated.email,
      password: validated.password,
      phoneNumber: validated.phoneNumber || undefined,
      gender: validated.gender,
    });

    return NextResponse.json({ data: user }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}