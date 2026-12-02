import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { createAdminVoucherSchema } from "@/lib/validation/admin.schema";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);

    const vouchers = await prisma.voucher.findMany({
      include: {
        _count: {
          select: {
            redemptions: true,
            assignments: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const data = vouchers.map((v) => ({
      id: v.id,
      code: v.code,
      name: v.name,
      discountType: v.discountType,
      discountValue: Number(v.discountValue),
      maxDiscount: v.maxDiscount !== null ? Number(v.maxDiscount) : null,
      minTransaction: Number(v.minTransaction),
      quota: v.quota,
      validFrom: v.validFrom,
      validUntil: v.validUntil,
      visibility: v.visibility,
      status: v.status,
      createdAt: v.createdAt,
      counts: v._count,
    }));

    return NextResponse.json({ data });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAuth(["ADMIN"]);
    const body = await req.json();
    const validated = createAdminVoucherSchema.parse(body);

    const existing = await prisma.voucher.findUnique({
      where: { code: validated.code },
      select: { id: true },
    });

    if (existing) {
      throw new AppError(
        `Kode voucher ${validated.code} sudah terdaftar.`,
        409,
        "VOUCHER_CODE_DUPLICATE"
      );
    }

    const created = await prisma.voucher.create({
      data: {
        code: validated.code,
        name: validated.name,
        discountType: validated.discountType,
        discountValue: validated.discountValue,
        maxDiscount: validated.maxDiscount ?? null,
        minTransaction: validated.minTransaction,
        quota: validated.quota,
        validFrom: new Date(validated.validFrom),
        validUntil: new Date(validated.validUntil),
        visibility: validated.visibility,
        createdBy: admin.id,
      },
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}