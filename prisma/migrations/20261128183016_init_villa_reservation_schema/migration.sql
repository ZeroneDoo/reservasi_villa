-- CreateTable
CREATE TABLE `users` (
    `id_user` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `role` ENUM('ADMIN', 'OWNER', 'CUSTOMER') NOT NULL DEFAULT 'CUSTOMER',
    `status` ENUM('ACTIVE', 'SUSPENDED', 'BANNED') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    INDEX `users_role_status_idx`(`role`, `status`),
    PRIMARY KEY (`id_user`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_profiles` (
    `id_profile` VARCHAR(191) NOT NULL,
    `id_user` VARCHAR(191) NOT NULL,
    `nama` VARCHAR(191) NOT NULL,
    `no_hp` VARCHAR(191) NULL,
    `jenis_kelamin` ENUM('MALE', 'FEMALE', 'OTHER') NULL,
    `avatar` TEXT NULL,
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `user_profiles_id_user_key`(`id_user`),
    PRIMARY KEY (`id_profile`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `owner_applications` (
    `id_application` VARCHAR(191) NOT NULL,
    `id_user` VARCHAR(191) NOT NULL,
    `nama_lengkap` VARCHAR(191) NOT NULL,
    `no_identitas` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `alasan_penolakan` TEXT NULL,
    `verified_by` VARCHAR(191) NULL,
    `verified_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `owner_applications_id_user_status_idx`(`id_user`, `status`),
    PRIMARY KEY (`id_application`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `owner_application_documents` (
    `id_document` VARCHAR(191) NOT NULL,
    `id_application` VARCHAR(191) NOT NULL,
    `jenis_dokumen` ENUM('KTP', 'NPWP', 'PROPERTY_DEED', 'OTHER') NOT NULL,
    `file_url` TEXT NOT NULL,
    `nama_file` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `owner_application_documents_id_application_idx`(`id_application`),
    PRIMARY KEY (`id_document`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `villa` (
    `id_villa` VARCHAR(191) NOT NULL,
    `id_pengelola` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `nama_villa` VARCHAR(191) NOT NULL,
    `deskripsi` TEXT NOT NULL,
    `alamat` TEXT NOT NULL,
    `harga_per_malam` DECIMAL(12, 2) NOT NULL,
    `kapasitas_tamu` INTEGER NOT NULL,
    `jumlah_kamar` INTEGER NOT NULL,
    `jumlah_kamar_mandi` INTEGER NOT NULL,
    `latitude` DECIMAL(10, 8) NULL,
    `longitude` DECIMAL(11, 8) NULL,
    `batas_pembatalan_hari` INTEGER NOT NULL DEFAULT 3,
    `status_verifikasi` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `alasan_penolakan` TEXT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `villa_slug_key`(`slug`),
    INDEX `villa_id_pengelola_idx`(`id_pengelola`),
    INDEX `villa_status_verifikasi_status_idx`(`status_verifikasi`, `status`),
    INDEX `villa_harga_per_malam_kapasitas_tamu_idx`(`harga_per_malam`, `kapasitas_tamu`),
    PRIMARY KEY (`id_villa`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `villa_photos` (
    `id_foto` VARCHAR(191) NOT NULL,
    `id_villa` VARCHAR(191) NOT NULL,
    `url_foto` TEXT NOT NULL,
    `keterangan` VARCHAR(191) NULL,
    `is_thumbnail` BOOLEAN NOT NULL DEFAULT false,
    `urutan` INTEGER NOT NULL DEFAULT 0,

    INDEX `villa_photos_id_villa_is_thumbnail_idx`(`id_villa`, `is_thumbnail`),
    PRIMARY KEY (`id_foto`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `facilities` (
    `id_fasilitas` VARCHAR(191) NOT NULL,
    `nama_fasilitas` VARCHAR(191) NOT NULL,
    `icon` VARCHAR(191) NULL,

    UNIQUE INDEX `facilities_nama_fasilitas_key`(`nama_fasilitas`),
    PRIMARY KEY (`id_fasilitas`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `villa_facilities` (
    `id_villa` VARCHAR(191) NOT NULL,
    `id_fasilitas` VARCHAR(191) NOT NULL,
    `keterangan` VARCHAR(191) NULL,

    PRIMARY KEY (`id_villa`, `id_fasilitas`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `villa_blocked_dates` (
    `id_block` VARCHAR(191) NOT NULL,
    `id_villa` VARCHAR(191) NOT NULL,
    `tanggal_mulai` DATE NOT NULL,
    `tanggal_selesai` DATE NOT NULL,
    `alasan` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `villa_blocked_dates_id_villa_tanggal_mulai_tanggal_selesai_idx`(`id_villa`, `tanggal_mulai`, `tanggal_selesai`),
    PRIMARY KEY (`id_block`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `survey_request` (
    `id_survey` VARCHAR(191) NOT NULL,
    `id_user` VARCHAR(191) NOT NULL,
    `id_villa` VARCHAR(191) NOT NULL,
    `tanggal_survey` DATE NOT NULL,
    `waktu_mulai` VARCHAR(10) NOT NULL,
    `waktu_selesai` VARCHAR(10) NOT NULL,
    `catatan` TEXT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `alasan_penolakan` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `survey_request_id_villa_tanggal_survey_status_idx`(`id_villa`, `tanggal_survey`, `status`),
    INDEX `survey_request_id_user_idx`(`id_user`),
    PRIMARY KEY (`id_survey`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `conversations` (
    `id_conversation` VARCHAR(191) NOT NULL,
    `id_customer` VARCHAR(191) NOT NULL,
    `id_pengelola` VARCHAR(191) NOT NULL,
    `id_villa` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `conversations_id_pengelola_updated_at_idx`(`id_pengelola`, `updated_at`),
    UNIQUE INDEX `conversations_id_customer_id_pengelola_id_villa_key`(`id_customer`, `id_pengelola`, `id_villa`),
    PRIMARY KEY (`id_conversation`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `messages` (
    `id_message` VARCHAR(191) NOT NULL,
    `id_conversation` VARCHAR(191) NOT NULL,
    `id_pengirim` VARCHAR(191) NOT NULL,
    `id_offer` VARCHAR(191) NULL,
    `pesan` TEXT NOT NULL,
    `tipe_pesan` ENUM('TEXT', 'PRICE_OFFER', 'SYSTEM_NOTIFICATION') NOT NULL DEFAULT 'TEXT',
    `status_baca` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `messages_id_offer_key`(`id_offer`),
    INDEX `messages_id_conversation_created_at_idx`(`id_conversation`, `created_at`),
    PRIMARY KEY (`id_message`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `price_offers` (
    `id_offer` VARCHAR(191) NOT NULL,
    `id_conversation` VARCHAR(191) NOT NULL,
    `id_pengirim` VARCHAR(191) NOT NULL,
    `harga_penawaran` DECIMAL(12, 2) NOT NULL,
    `catatan` TEXT NULL,
    `status` ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `berlaku_sampai` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `price_offers_id_conversation_status_idx`(`id_conversation`, `status`),
    PRIMARY KEY (`id_offer`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `voucher` (
    `id_voucher` VARCHAR(191) NOT NULL,
    `kode_voucher` VARCHAR(191) NOT NULL,
    `nama_voucher` VARCHAR(191) NOT NULL,
    `tipe_diskon` ENUM('PERCENTAGE', 'FIXED') NOT NULL,
    `nilai_diskon` DECIMAL(12, 2) NOT NULL,
    `maksimal_diskon` DECIMAL(12, 2) NULL,
    `minimal_transaksi` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `kuota` INTEGER NOT NULL,
    `mulai_berlaku` DATETIME(3) NOT NULL,
    `berakhir_pada` DATETIME(3) NOT NULL,
    `visibility` ENUM('PUBLIC', 'PRIVATE') NOT NULL DEFAULT 'PUBLIC',
    `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    `id_pembuat` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `voucher_kode_voucher_key`(`kode_voucher`),
    INDEX `voucher_visibility_status_berakhir_pada_idx`(`visibility`, `status`, `berakhir_pada`),
    PRIMARY KEY (`id_voucher`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `voucher_assignments` (
    `id_assignment` VARCHAR(191) NOT NULL,
    `id_voucher` VARCHAR(191) NOT NULL,
    `id_user` VARCHAR(191) NOT NULL,
    `assigned_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `voucher_assignments_id_voucher_id_user_key`(`id_voucher`, `id_user`),
    PRIMARY KEY (`id_assignment`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `voucher_redemptions` (
    `id_redemption` VARCHAR(191) NOT NULL,
    `id_voucher` VARCHAR(191) NOT NULL,
    `id_user` VARCHAR(191) NOT NULL,
    `id_reservasi` VARCHAR(191) NOT NULL,
    `tanggal_penggunaan` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `voucher_redemptions_id_reservasi_key`(`id_reservasi`),
    INDEX `voucher_redemptions_id_voucher_id_user_idx`(`id_voucher`, `id_user`),
    PRIMARY KEY (`id_redemption`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reservations` (
    `id_reservasi` VARCHAR(191) NOT NULL,
    `id_user` VARCHAR(191) NOT NULL,
    `id_villa` VARCHAR(191) NOT NULL,
    `id_offer` VARCHAR(191) NULL,
    `id_voucher` VARCHAR(191) NULL,
    `kode_booking` VARCHAR(191) NOT NULL,
    `tgl_checkin` DATE NOT NULL,
    `tgl_checkout` DATE NOT NULL,
    `jumlah_tamu` INTEGER NOT NULL,
    `harga_per_malam` DECIMAL(12, 2) NOT NULL,
    `subtotal` DECIMAL(12, 2) NOT NULL,
    `total_diskon` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `total_harga` DECIMAL(12, 2) NOT NULL,
    `batas_pembatalan_hari` INTEGER NOT NULL,
    `status` ENUM('PENDING_PAYMENT', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED', 'EXPIRED') NOT NULL DEFAULT 'PENDING_PAYMENT',
    `alasan_pembatalan` TEXT NULL,
    `dibatalkan_oleh` ENUM('ADMIN', 'OWNER', 'CUSTOMER') NULL,
    `cancelled_at` DATETIME(3) NULL,
    `jumlah_refund` DECIMAL(12, 2) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `reservations_id_offer_key`(`id_offer`),
    UNIQUE INDEX `reservations_kode_booking_key`(`kode_booking`),
    INDEX `reservations_id_villa_tgl_checkin_tgl_checkout_status_idx`(`id_villa`, `tgl_checkin`, `tgl_checkout`, `status`),
    INDEX `reservations_id_user_status_idx`(`id_user`, `status`),
    PRIMARY KEY (`id_reservasi`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `payments` (
    `id_pembayaran` VARCHAR(191) NOT NULL,
    `id_reservasi` VARCHAR(191) NOT NULL,
    `metode_pembayaran` VARCHAR(191) NOT NULL,
    `kode_transaksi` VARCHAR(191) NOT NULL,
    `jumlah_pembayaran` DECIMAL(12, 2) NOT NULL,
    `status` ENUM('PENDING', 'PAID', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    `tgl_pembayaran` DATETIME(3) NULL,
    `bukti_pembayaran` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `payments_kode_transaksi_key`(`kode_transaksi`),
    INDEX `payments_id_reservasi_status_idx`(`id_reservasi`, `status`),
    PRIMARY KEY (`id_pembayaran`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reviews` (
    `id_ulasan` VARCHAR(191) NOT NULL,
    `id_reservasi` VARCHAR(191) NOT NULL,
    `id_user` VARCHAR(191) NOT NULL,
    `rating` INTEGER NOT NULL,
    `komentar` TEXT NOT NULL,
    `tgl_ulasan` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `reviews_id_reservasi_key`(`id_reservasi`),
    INDEX `reviews_id_user_idx`(`id_user`),
    PRIMARY KEY (`id_ulasan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notifications` (
    `id_notification` VARCHAR(191) NOT NULL,
    `id_user` VARCHAR(191) NOT NULL,
    `type` ENUM('OWNER_VERIFICATION', 'VILLA_MODERATION', 'SURVEY_UPDATE', 'NEW_MESSAGE', 'PRICE_OFFER', 'RESERVATION_UPDATE', 'PAYMENT_UPDATE', 'REVIEW_REMINDER', 'SYSTEM') NOT NULL DEFAULT 'SYSTEM',
    `title` VARCHAR(191) NOT NULL,
    `message` TEXT NOT NULL,
    `reference_id` VARCHAR(191) NULL,
    `reference_type` VARCHAR(191) NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `notifications_id_user_is_read_created_at_idx`(`id_user`, `is_read`, `created_at`),
    PRIMARY KEY (`id_notification`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `user_profiles` ADD CONSTRAINT `user_profiles_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `owner_applications` ADD CONSTRAINT `owner_applications_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `owner_applications` ADD CONSTRAINT `owner_applications_verified_by_fkey` FOREIGN KEY (`verified_by`) REFERENCES `users`(`id_user`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `owner_application_documents` ADD CONSTRAINT `owner_application_documents_id_application_fkey` FOREIGN KEY (`id_application`) REFERENCES `owner_applications`(`id_application`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `villa` ADD CONSTRAINT `villa_id_pengelola_fkey` FOREIGN KEY (`id_pengelola`) REFERENCES `users`(`id_user`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `villa_photos` ADD CONSTRAINT `villa_photos_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa`(`id_villa`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `villa_facilities` ADD CONSTRAINT `villa_facilities_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa`(`id_villa`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `villa_facilities` ADD CONSTRAINT `villa_facilities_id_fasilitas_fkey` FOREIGN KEY (`id_fasilitas`) REFERENCES `facilities`(`id_fasilitas`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `villa_blocked_dates` ADD CONSTRAINT `villa_blocked_dates_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa`(`id_villa`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `survey_request` ADD CONSTRAINT `survey_request_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `survey_request` ADD CONSTRAINT `survey_request_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa`(`id_villa`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `conversations` ADD CONSTRAINT `conversations_id_customer_fkey` FOREIGN KEY (`id_customer`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `conversations` ADD CONSTRAINT `conversations_id_pengelola_fkey` FOREIGN KEY (`id_pengelola`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `conversations` ADD CONSTRAINT `conversations_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa`(`id_villa`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `messages` ADD CONSTRAINT `messages_id_conversation_fkey` FOREIGN KEY (`id_conversation`) REFERENCES `conversations`(`id_conversation`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `messages` ADD CONSTRAINT `messages_id_pengirim_fkey` FOREIGN KEY (`id_pengirim`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `messages` ADD CONSTRAINT `messages_id_offer_fkey` FOREIGN KEY (`id_offer`) REFERENCES `price_offers`(`id_offer`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `price_offers` ADD CONSTRAINT `price_offers_id_conversation_fkey` FOREIGN KEY (`id_conversation`) REFERENCES `conversations`(`id_conversation`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `price_offers` ADD CONSTRAINT `price_offers_id_pengirim_fkey` FOREIGN KEY (`id_pengirim`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `voucher` ADD CONSTRAINT `voucher_id_pembuat_fkey` FOREIGN KEY (`id_pembuat`) REFERENCES `users`(`id_user`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `voucher_assignments` ADD CONSTRAINT `voucher_assignments_id_voucher_fkey` FOREIGN KEY (`id_voucher`) REFERENCES `voucher`(`id_voucher`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `voucher_assignments` ADD CONSTRAINT `voucher_assignments_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `voucher_redemptions` ADD CONSTRAINT `voucher_redemptions_id_voucher_fkey` FOREIGN KEY (`id_voucher`) REFERENCES `voucher`(`id_voucher`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `voucher_redemptions` ADD CONSTRAINT `voucher_redemptions_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `voucher_redemptions` ADD CONSTRAINT `voucher_redemptions_id_reservasi_fkey` FOREIGN KEY (`id_reservasi`) REFERENCES `reservations`(`id_reservasi`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reservations` ADD CONSTRAINT `reservations_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users`(`id_user`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reservations` ADD CONSTRAINT `reservations_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa`(`id_villa`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reservations` ADD CONSTRAINT `reservations_id_offer_fkey` FOREIGN KEY (`id_offer`) REFERENCES `price_offers`(`id_offer`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reservations` ADD CONSTRAINT `reservations_id_voucher_fkey` FOREIGN KEY (`id_voucher`) REFERENCES `voucher`(`id_voucher`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `payments` ADD CONSTRAINT `payments_id_reservasi_fkey` FOREIGN KEY (`id_reservasi`) REFERENCES `reservations`(`id_reservasi`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_id_reservasi_fkey` FOREIGN KEY (`id_reservasi`) REFERENCES `reservations`(`id_reservasi`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;
