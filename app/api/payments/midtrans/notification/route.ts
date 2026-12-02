import { NextRequest, NextResponse } from "next/server";
import { reservationService } from "@/data/container";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    await reservationService.handleMidtransWebhook({
      order_id: String(body.order_id || ""),
      status_code: String(body.status_code || ""),
      gross_amount: String(body.gross_amount || ""),
      signature_key: String(body.signature_key || ""),
      transaction_status: String(body.transaction_status || ""),
      fraud_status: typeof body.fraud_status === "string" ? body.fraud_status : undefined,
    });

    return NextResponse.json({ received: true });
  } catch (error) {
    return handleApiError(error);
  }
}x