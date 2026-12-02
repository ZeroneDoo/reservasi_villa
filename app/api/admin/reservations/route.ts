import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);

    const records = await prisma.reservation.findMany({
      include: {
        villa: {
          select: {
            id: true,
            name: true,
            slug: true,
            owner: {
              select: {
                email: true,
                profile: { select: { fullName: true } },
              },
            },
          },
        },
        customer: {
          select: {
            id: true,
            email: true,
            profile: { select: { fullName: true, phoneNumber: true } },
          },
        },
        payments: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const data = records.map((r) => ({
      id: r.id,
      bookingCode: r.bookingCode,
      checkInDate: r.checkInDate,
      checkOutDate: r.checkOutDate,
      guestCount: r.guestCount,
      subtotal: Number(r.subtotal),
      totalDiscount: Number(r.totalDiscount),
      totalPrice: Number(r.totalPrice),
      status: r.status,
      createdAt: r.createdAt,
      villa: r.villa,
      customer: r.customer,
      payments: r.payments.map((p) => ({
        id: p.id,
        paymentMethod: p.paymentMethod,
        transactionCode: p.transactionCode,
        amount: Number(p.amount),
        status: p.status,
        paidAt: p.paidAt,
      })),
    }));

    return NextResponse.json({ data });
  } catch (error) {
    return handleApiError(error);
  }
}