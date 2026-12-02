import { NotificationType } from "@/src/generated/prisma/enums";
import { prisma } from "@/infrastructure/database/prisma";
import { FonnteWhatsAppClient } from "@/infrastructure/notification/fonnte-whatsapp.client";

interface DispatchNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  inAppMessage: string;
  whatsAppMessage: string;
  referenceId?: string;
  referenceType?: string;
}

export class NotificationDispatcherService {
  private readonly appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "http://localhost:3000";

  constructor(private readonly whatsAppClient: FonnteWhatsAppClient) {}

  async dispatch(input: DispatchNotificationInput): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: input.userId },
      select: {
        id: true,
        profile: {
          select: {
            fullName: true,
            phoneNumber: true,
          },
        },
      },
    });

    if (!user) return;

    await Promise.allSettled([
      prisma.notification.create({
        data: {
          userId: input.userId,
          type: input.type,
          title: input.title,
          message: input.inAppMessage,
          referenceId: input.referenceId ?? null,
          referenceType: input.referenceType ?? null,
        },
      }),
      user.profile?.phoneNumber
        ? this.whatsAppClient.sendMessage({
            target: user.profile.phoneNumber,
            message: input.whatsAppMessage,
          })
        : Promise.resolve({ sent: false, reason: "NO_PHONE" }),
    ]);
  }

  async notifyOwnerApplicationReviewed(params: {
    applicantUserId: string;
    applicantName: string;
    decision: "APPROVED" | "REJECTED";
    rejectionReason?: string | null;
    applicationId: string;
  }) {
    const isApproved = params.decision === "APPROVED";
    const title = isApproved
      ? "Pengajuan Mitra Owner Disetujui"
      : "Pengajuan Mitra Owner Memerlukan Perbaikan";

    const inAppMessage = isApproved
      ? "Selamat! Akun Anda telah diverifikasi sebagai Mitra Owner VillaStay."
      : `Pengajuan Owner ditolak: ${params.rejectionReason || "Dokumen belum sesuai."}`;

    const whatsAppMessage = isApproved
      ? [
          `*VillaStay - Verifikasi Mitra Owner*`,
          `Halo ${params.applicantName},`,
          `Selamat! Pengajuan verifikasi Mitra Owner Anda telah *DISETUJUI* oleh Admin.`,
          `Anda kini dapat mendaftarkan dan mengelola unit villa melalui Portal Owner:`,
          `${this.appUrl}/owner/villas`,
        ].join("\n\n")
      : [
          `*VillaStay - Status Verifikasi Mitra Owner*`,
          `Halo ${params.applicantName},`,
          `Pengajuan verifikasi Mitra Owner Anda belum dapat disetujui.`,
          `Alasan: ${params.rejectionReason || "Silakan periksa kembali kelengkapan dokumen identitas."}`,
          `Ajukan ulang dokumen melalui tautan berikut:`,
          `${this.appUrl}/become-owner`,
        ].join("\n\n");

    await this.dispatch({
      userId: params.applicantUserId,
      type: "OWNER_VERIFICATION",
      title,
      inAppMessage,
      whatsAppMessage,
      referenceId: params.applicationId,
      referenceType: "OWNER_APPLICATION",
    });
  }

  async notifyVillaModerationReviewed(params: {
    ownerUserId: string;
    villaId: string;
    villaName: string;
    villaSlug: string;
    decision: "APPROVED" | "REJECTED";
    rejectionReason?: string | null;
  }) {
    const isApproved = params.decision === "APPROVED";
    const title = isApproved
      ? `Properti ${params.villaName} Lolos Moderasi`
      : `Properti ${params.villaName} Ditolak Moderasi`;

    const inAppMessage = isApproved
      ? `${params.villaName} kini aktif dan tampil di katalog publik VillaStay.`
      : `${params.villaName} ditolak: ${params.rejectionReason || "Perlu penyesuaian data properti."}`;

    const whatsAppMessage = isApproved
      ? [
          `*VillaStay - Moderasi Properti Disetujui*`,
          `Properti *${params.villaName}* telah lolos verifikasi Admin dan sekarang tampil di katalog publik.`,
          `Lihat halaman properti Anda:`,
          `${this.appUrl}/villas/${params.villaSlug}`,
        ].join("\n\n")
      : [
          `*VillaStay - Hasil Moderasi Properti*`,
          `Properti *${params.villaName}* belum lolos moderasi Admin.`,
          `Catatan Admin: ${params.rejectionReason || "Mohon lengkapi foto dan detail properti."}`,
          `Perbarui data properti Anda di Portal Owner:`,
          `${this.appUrl}/owner/villas`,
        ].join("\n\n");

    await this.dispatch({
      userId: params.ownerUserId,
      type: "VILLA_MODERATION",
      title,
      inAppMessage,
      whatsAppMessage,
      referenceId: params.villaId,
      referenceType: "VILLA",
    });
  }

  async notifyCustomerPaymentConfirmed(params: {
    reservationId: string;
    bookingCode: string;
    customerId: string;
    customerName: string;
    villaName: string;
    checkInDate: string;
    checkOutDate: string;
    totalPriceFormatted: string;
  }) {
    await this.dispatch({
      userId: params.customerId,
      type: "PAYMENT_UPDATE",
      title: `Pembayaran Berhasil (${params.bookingCode})`,
      inAppMessage: `Pembayaran reservasi Anda di ${params.villaName} telah berhasil dikonfirmasi.`,
      whatsAppMessage: [
        `*VillaStay - Pembayaran Berhasil*`,
        `Halo ${params.customerName},`,
        `Pembayaran untuk reservasi Anda dengan kode booking *${params.bookingCode}* telah berhasil kami terima.`,
        `- Properti: ${params.villaName}`,
        `- Check-in: ${params.checkInDate}`,
        `- Check-out: ${params.checkOutDate}`,
        `- Total Dibayar: ${params.totalPriceFormatted}`,
        `Lihat detail reservasi dan invoice Anda:`,
        `${this.appUrl}/reservations/${params.reservationId}/payment`,
      ].join("\n"),
      referenceId: params.reservationId,
      referenceType: "RESERVATION",
    });
  }

  async notifyOwnerPaidReservationReceived(params: {
    reservationId: string;
    bookingCode: string;
    ownerId: string;
    customerName: string;
    villaName: string;
    checkInDate: string;
    checkOutDate: string;
    guestCount: number;
    totalPriceFormatted: string;
  }) {
    await this.dispatch({
      userId: params.ownerId,
      type: "RESERVATION_UPDATE",
      title: `Pesanan Baru Masuk (${params.bookingCode})`,
      inAppMessage: `${params.customerName} telah memesan dan melunasi reservasi ${params.villaName} (${params.checkInDate} s.d. ${params.checkOutDate}).`,
      whatsAppMessage: [
        `*VillaStay - Pesanan Baru Masuk*`,
        `Ada pesanan baru untuk properti *${params.villaName}* yang telah berhasil dibayar oleh tamu.`,
        `- Nama Tamu: *${params.customerName}*`,
        `- Kode Booking: *${params.bookingCode}*`,
        `- Jadwal Menginap: ${params.checkInDate} s.d. ${params.checkOutDate}`,
        `- Jumlah Tamu: ${params.guestCount} orang`,
        `- Total Pembayaran: ${params.totalPriceFormatted}`,
        `Kelola jadwal tamu di Portal Owner:`,
        `${this.appUrl}/owner/reservations`,
      ].join("\n"),
      referenceId: params.reservationId,
      referenceType: "RESERVATION",
    });
  }

  async notifyPaymentConfirmed(params: {
    reservationId: string;
    bookingCode: string;
    customerId: string;
    customerName: string;
    ownerId: string;
    villaName: string;
    checkInDate: string;
    checkOutDate: string;
    guestCount: number;
    totalPriceFormatted: string;
  }) {
    await Promise.allSettled([
      this.notifyCustomerPaymentConfirmed({
        reservationId: params.reservationId,
        bookingCode: params.bookingCode,
        customerId: params.customerId,
        customerName: params.customerName,
        villaName: params.villaName,
        checkInDate: params.checkInDate,
        checkOutDate: params.checkOutDate,
        totalPriceFormatted: params.totalPriceFormatted,
      }),
      this.notifyOwnerPaidReservationReceived({
        reservationId: params.reservationId,
        bookingCode: params.bookingCode,
        ownerId: params.ownerId,
        customerName: params.customerName,
        villaName: params.villaName,
        checkInDate: params.checkInDate,
        checkOutDate: params.checkOutDate,
        guestCount: params.guestCount,
        totalPriceFormatted: params.totalPriceFormatted,
      }),
    ]);
  }

  async notifyReservationCreated(params: {
    reservationId: string;
    bookingCode: string;
    ownerId: string;
    customerName: string;
    villaName: string;
    checkInDate: string;
    checkOutDate: string;
    guestCount: number;
    totalPriceFormatted: string;
  }) {
    await this.dispatch({
      userId: params.ownerId,
      type: "RESERVATION_UPDATE",
      title: `Pengajuan Reservasi Baru (${params.bookingCode})`,
      inAppMessage: `${params.customerName} memesan ${params.villaName} (${params.checkInDate} s.d. ${params.checkOutDate}) - menunggu pembayaran.`,
      whatsAppMessage: [
        `*VillaStay - Pengajuan Reservasi Baru*`,
        `Tamu *${params.customerName}* baru saja membuat reservasi untuk *${params.villaName}* (menunggu pembayaran).`,
        `- Kode Booking: *${params.bookingCode}*`,
        `- Jadwal: ${params.checkInDate} s.d. ${params.checkOutDate}`,
        `- Jumlah Tamu: ${params.guestCount} orang`,
        `- Total Tagihan: ${params.totalPriceFormatted}`,
        `Pantau status reservasi di Portal Owner:`,
        `${this.appUrl}/owner/reservations`,
      ].join("\n"),
      referenceId: params.reservationId,
      referenceType: "RESERVATION",
    });
  }

  async notifySurveyRequested(params: {
    surveyId: string;
    ownerId: string;
    customerName: string;
    villaName: string;
    surveyDate: string;
    startTime: string;
    endTime: string;
    notes?: string | null;
  }) {
    const noteLine = params.notes?.trim()
      ? `- Catatan Tamu: "${params.notes.trim()}"`
      : `- Catatan Tamu: -`;

    await this.dispatch({
      userId: params.ownerId,
      type: "SURVEY_UPDATE",
      title: `Permintaan Survey Masuk - ${params.villaName}`,
      inAppMessage: `${params.customerName} mengajukan jadwal survey ke ${params.villaName} pada ${params.surveyDate} (${params.startTime}-${params.endTime}).`,
      whatsAppMessage: [
        `*VillaStay - Permintaan Survey Masuk*`,
        `Calon tamu *${params.customerName}* mengajukan kunjungan survey lokasi untuk *${params.villaName}*.`,
        `- Tanggal: *${params.surveyDate}*`,
        `- Waktu: *${params.startTime} - ${params.endTime} WIB*`,
        noteLine,
        `Terima atau tolak pengajuan survey di Portal Owner:`,
        `${this.appUrl}/owner/surveys`,
      ].join("\n"),
      referenceId: params.surveyId,
      referenceType: "SURVEY_REQUEST",
    });
  }

  async notifySurveyReviewed(params: {
    surveyId: string;
    customerId: string;
    villaName: string;
    surveyDate: string;
    startTime: string;
    endTime: string;
    decision: "APPROVED" | "REJECTED";
    rejectionReason?: string | null;
  }) {
    const isApproved = params.decision === "APPROVED";
    const title = isApproved
      ? `Request Survey Diterima (${params.villaName})`
      : `Request Survey Ditolak (${params.villaName})`;

    const inAppMessage = isApproved
      ? `Pengajuan survey Anda ke ${params.villaName} pada ${params.surveyDate} (${params.startTime}-${params.endTime}) telah diterima oleh Owner.`
      : `Pengajuan survey Anda ke ${params.villaName} pada ${params.surveyDate} ditolak: ${params.rejectionReason || "Jadwal tidak tersedia."}`;

    const whatsAppMessage = isApproved
      ? [
          `*VillaStay - Pengajuan Survey Diterima*`,
          `Pengajuan survey lokasi Anda ke *${params.villaName}* telah *DITERIMA* oleh Owner.`,
          `- Tanggal: *${params.surveyDate}*`,
          `- Waktu: *${params.startTime} - ${params.endTime} WIB*`,
          `Lihat detail jadwal survey Anda:`,
          `${this.appUrl}/reservations`,
        ].join("\n")
      : [
          `*VillaStay - Pengajuan Survey Ditolak*`,
          `Mohon maaf, pengajuan survey Anda ke *${params.villaName}* pada ${params.surveyDate} telah *DITOLAK* oleh Owner.`,
          `Alasan: ${params.rejectionReason || "Jadwal bentrok atau properti sedang tidak tersedia."}`,
          `Anda dapat mengajukan ulang jadwal di waktu lain melalui halaman properti.`,
        ].join("\n");

    await this.dispatch({
      userId: params.customerId,
      type: "SURVEY_UPDATE",
      title,
      inAppMessage,
      whatsAppMessage,
      referenceId: params.surveyId,
      referenceType: "SURVEY_REQUEST",
    });
  }

  async notifyReservationStatusUpdated(params: {
    reservationId: string;
    bookingCode: string;
    customerId: string;
    customerName: string;
    villaName: string;
    status: "CHECKED_IN" | "COMPLETED";
  }) {
    const isCompleted = params.status === "COMPLETED";
    const title = isCompleted
      ? `Masa Menginap Selesai (${params.bookingCode})`
      : `Check-in Tercatat (${params.bookingCode})`;

    const inAppMessage = isCompleted
      ? `Terima kasih telah menginap di ${params.villaName}. Bagikan ulasan pengalaman Anda.`
      : `Status reservasi ${params.bookingCode} di ${params.villaName} diperbarui menjadi Sedang Menginap.`;

    const whatsAppMessage = isCompleted
      ? [
          `*VillaStay - Terima Kasih Telah Menginap*`,
          `Halo ${params.customerName},`,
          `Masa menginap Anda di *${params.villaName}* (${params.bookingCode}) telah selesai.`,
          `Bagikan ulasan dan rating bintang untuk membantu calon tamu lainnya:`,
          `${this.appUrl}/reservations`,
        ].join("\n\n")
      : [
          `*VillaStay - Konfirmasi Check-in*`,
          `Halo ${params.customerName},`,
          `Selamat menikmati masa menginap Anda di *${params.villaName}* (${params.bookingCode}).`,
          `Detail reservasi: ${this.appUrl}/reservations`,
        ].join("\n\n");

    await this.dispatch({
      userId: params.customerId,
      type: isCompleted ? "REVIEW_REMINDER" : "RESERVATION_UPDATE",
      title,
      inAppMessage,
      whatsAppMessage,
      referenceId: params.reservationId,
      referenceType: "RESERVATION",
    });
  }

  async notifyNewVillaReview(params: {
    ownerId: string;
    villaId: string;
    villaName: string;
    villaSlug: string;
    reviewerName: string;
    rating: number;
    comment: string;
  }) {
    await this.dispatch({
      userId: params.ownerId,
      type: "SYSTEM",
      title: `Ulasan Baru (${params.rating}/5) untuk ${params.villaName}`,
      inAppMessage: `${params.reviewerName} memberi rating ${params.rating}/5: "${params.comment.slice(0, 80)}"`,
      whatsAppMessage: [
        `*VillaStay - Ulasan Tamu Terverifikasi*`,
        `Properti *${params.villaName}* menerima ulasan baru dari *${params.reviewerName}*.`,
        `- Rating: ${params.rating} / 5 Bintang`,
        `- Komentar: "${params.comment}"`,
        `Lihat halaman properti:`,
        `${this.appUrl}/villas/${params.villaSlug}`,
      ].join("\n"),
      referenceId: params.villaId,
      referenceType: "VILLA",
    });
  }
}