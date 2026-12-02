export interface SendWhatsAppPayload {
  target: string;
  message: string;
  delay?: string;
}

export interface SendWhatsAppResult {
  sent: boolean;
  reason?: string;
}

export class FonnteWhatsAppClient {
  private readonly token = process.env.FONNTE_TOKEN?.trim() || "";
  private readonly baseUrl =
    process.env.FONNTE_BASE_URL?.trim() || "https://api.fonnte.com/send";

  normalizePhoneNumber(rawPhone: string | null | undefined): string | null {
    if (!rawPhone) return null;
    const digitsOnly = rawPhone.replace(/\D/g, "");
    if (!digitsOnly) return null;

    if (digitsOnly.startsWith("0")) {
      return `62${digitsOnly.slice(1)}`;
    }
    if (digitsOnly.startsWith("8")) {
      return `62${digitsOnly}`;
    }
    if (digitsOnly.startsWith("62")) {
      return digitsOnly;
    }
    return digitsOnly;
  }

  async sendMessage(payload: SendWhatsAppPayload): Promise<SendWhatsAppResult> {
    if (!this.token) {
      console.warn(
        "[FonnteWhatsAppClient] FONNTE_TOKEN belum dikonfigurasi. Pengiriman WhatsApp dilewati."
      );
      return { sent: false, reason: "MISSING_TOKEN" };
    }

    const normalizedTarget = this.normalizePhoneNumber(payload.target);
    if (!normalizedTarget || normalizedTarget.length < 10) {
      return { sent: false, reason: "INVALID_PHONE_NUMBER" };
    }

    try {
      const formBody = new URLSearchParams();
      formBody.set("target", normalizedTarget);
      formBody.set("message", payload.message);
      formBody.set("countryCode", "62");
      if (payload.delay) {
        formBody.set("delay", payload.delay);
      }

      const response = await fetch(this.baseUrl, {
        method: "POST",
        headers: {
          Authorization: this.token,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formBody.toString(),
        cache: "no-store",
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.status === false) {
        console.error("[FonnteWhatsAppClient] Gagal mengirim pesan:", result);
        return {
          sent: false,
          reason: typeof result?.reason === "string" ? result.reason : "API_ERROR",
        };
      }

      return { sent: true };
    } catch (error) {
      console.error("[FonnteWhatsAppClient] Kesalahan jaringan:", error);
      return { sent: false, reason: "NETWORK_ERROR" };
    }
  }
}