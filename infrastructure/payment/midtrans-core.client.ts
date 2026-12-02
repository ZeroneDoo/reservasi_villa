import crypto from "crypto";
import { AppError } from "@/lib/errors/app-error";

export type CustomPaymentMethod =
  | "VA_BCA"
  | "VA_BNI"
  | "VA_BRI"
  | "VA_PERMATA"
  | "MANDIRI_BILL"
  | "QRIS";

export interface MidtransChargeInput {
  orderId: string;
  grossAmount: number;
  paymentMethod: CustomPaymentMethod;
  bookingCode: string;
  villaName: string;
}

export interface MidtransChargeResult {
  transactionId: string;
  transactionStatus: string;
  bankCode: string | null;
  vaNumber: string | null;
  billerCode: string | null;
  billKey: string | null;
  qrCodeUrl: string | null;
  qrString: string | null;
  expiresAt: Date | null;
  rawResponse: Record<string, unknown>;
}

export interface MidtransStatusResult {
  orderId: string;
  transactionStatus: string;
  fraudStatus?: string;
  statusCode: string;
  grossAmount: string;
  rawResponse: Record<string, unknown>;
}

export class MidtransCoreClient {
  private readonly serverKey: string;
  private readonly baseUrl: string;

  constructor() {
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey) {
      throw new Error("MIDTRANS_SERVER_KEY belum diatur pada environment variable.");
    }
    this.serverKey = serverKey;
    const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";
    this.baseUrl = isProduction
      ? "https://api.midtrans.com/v2"
      : "https://api.sandbox.midtrans.com/v2";
  }

  private getAuthHeader(): string {
    const encoded = Buffer.from(`${this.serverKey}:`).toString("base64");
    return `Basic ${encoded}`;
  }

  private buildChargePayload(input: MidtransChargeInput): Record<string, unknown> {
    const basePayload = {
      transaction_details: {
        order_id: input.orderId,
        gross_amount: Math.round(input.grossAmount),
      },
      item_details: [
        {
          id: input.bookingCode,
          price: Math.round(input.grossAmount),
          quantity: 1,
          name: `Reservasi ${input.villaName}`.slice(0, 50),
        },
      ],
      custom_expiry: {
        expiry_duration: 60,
        unit: "minute",
      },
    };

    switch (input.paymentMethod) {
      case "VA_BCA":
        return {
          ...basePayload,
          payment_type: "bank_transfer",
          bank_transfer: { bank: "bca" },
        };
      case "VA_BNI":
        return {
          ...basePayload,
          payment_type: "bank_transfer",
          bank_transfer: { bank: "bni" },
        };
      case "VA_BRI":
        return {
          ...basePayload,
          payment_type: "bank_transfer",
          bank_transfer: { bank: "bri" },
        };
      case "VA_PERMATA":
        return {
          ...basePayload,
          payment_type: "permata",
        };
      case "MANDIRI_BILL":
        return {
          ...basePayload,
          payment_type: "echannel",
          echannel: {
            bill_info1: "Reservasi VillaStay",
            bill_info2: input.bookingCode,
          },
        };
      case "QRIS":
        return {
          ...basePayload,
          payment_type: "qris",
          qris: {
            acquirer: "gopay",
          },
        };
      default:
        throw new AppError("Metode pembayaran tidak didukung oleh Midtrans Core API.", 400);
    }
  }

  private parseExpiryTime(expiryTimeStr?: string): Date | null {
    if (!expiryTimeStr) return null;
    // Midtrans mengembalikan waktu WIB (UTC+7), contoh: "2026-11-29 14:45:00"
    const isoLike = expiryTimeStr.includes("T")
      ? expiryTimeStr
      : `${expiryTimeStr.replace(" ", "T")}+07:00`;
    const parsed = new Date(isoLike);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  async charge(input: MidtransChargeInput): Promise<MidtransChargeResult> {
    const payload = this.buildChargePayload(input);

    const response = await fetch(`${this.baseUrl}/charge`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: this.getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as Record<string, unknown>;
    const statusCode = String(data.status_code || "");

    if (!response.ok || (statusCode !== "200" && statusCode !== "201")) {
      throw new AppError(
        `Midtrans Sandbox menolak transaksi: ${String(data.status_message || "Gagal membuat tagihan.")}`,
        502,
        "MIDTRANS_CHARGE_FAILED"
      );
    }

    const vaNumbers = Array.isArray(data.va_numbers)
      ? (data.va_numbers as Array<{ bank?: string; va_number?: string }>)
      : [];
    const actions = Array.isArray(data.actions)
      ? (data.actions as Array<{ name?: string; url?: string }>)
      : [];

    const permataVa =
      typeof data.permata_va_number === "string" ? data.permata_va_number : null;
    const bankVa = vaNumbers[0]?.va_number ?? null;
    const bankCode =
      vaNumbers[0]?.bank?.toUpperCase() ??
      (permataVa
        ? "PERMATA"
        : input.paymentMethod === "MANDIRI_BILL"
        ? "MANDIRI"
        : input.paymentMethod === "QRIS"
        ? "QRIS"
        : null);

    const qrAction = actions.find((item) => item.name === "generate-qr-code");

    return {
      transactionId: String(data.transaction_id || ""),
      transactionStatus: String(data.transaction_status || "pending"),
      bankCode,
      vaNumber: bankVa || permataVa,
      billerCode: typeof data.biller_code === "string" ? data.biller_code : null,
      billKey: typeof data.bill_key === "string" ? data.bill_key : null,
      qrCodeUrl: qrAction?.url ?? null,
      qrString: typeof data.qr_string === "string" ? data.qr_string : null,
      expiresAt: this.parseExpiryTime(
        typeof data.expiry_time === "string" ? data.expiry_time : undefined
      ),
      rawResponse: data,
    };
  }

  async getTransactionStatus(orderId: string): Promise<MidtransStatusResult> {
    const response = await fetch(`${this.baseUrl}/${encodeURIComponent(orderId)}/status`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: this.getAuthHeader(),
      },
      cache: "no-store",
    });

    const data = (await response.json()) as Record<string, unknown>;
    if (!response.ok || String(data.status_code) === "404") {
      throw new AppError(
        String(data.status_message || "Status transaksi tidak ditemukan di Midtrans."),
        404
      );
    }

    return {
      orderId: String(data.order_id || orderId),
      transactionStatus: String(data.transaction_status || "pending"),
      fraudStatus: typeof data.fraud_status === "string" ? data.fraud_status : undefined,
      statusCode: String(data.status_code || ""),
      grossAmount: String(data.gross_amount || ""),
      rawResponse: data,
    };
  }

  verifySignatureKey(params: {
    orderId: string;
    statusCode: string;
    grossAmount: string;
    signatureKey: string;
  }): boolean {
    const raw = `${params.orderId}${params.statusCode}${params.grossAmount}${this.serverKey}`;
    const expectedHash = crypto.createHash("sha512").update(raw).digest("hex");

    const expectedBuffer = Buffer.from(expectedHash, "utf8");
    const receivedBuffer = Buffer.from(params.signatureKey, "utf8");

    if (expectedBuffer.length !== receivedBuffer.length) {
      return false;
    }
    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
  }

  async cancelTransaction(orderId: string): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/${encodeURIComponent(orderId)}/cancel`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: this.getAuthHeader(),
        },
      });
    } catch {
      // Abaikan jika transaksi lama sudah kedaluwarsa atau belum terdaftar aktif di simulator
    }
  }
}