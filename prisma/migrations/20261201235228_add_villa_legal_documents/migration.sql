-- DropForeignKey
ALTER TABLE `villa` DROP FOREIGN KEY `villa_id_pengelola_fkey`;

-- CreateTable
CREATE TABLE `villa_documents` (
    `id_document` VARCHAR(191) NOT NULL,
    `id_villa` VARCHAR(191) NOT NULL,
    `jenis_dokumen` ENUM('AKTA_JUAL_BELI', 'SHM', 'IMB_PBG', 'SURAT_KUASA', 'OTHER') NOT NULL DEFAULT 'AKTA_JUAL_BELI',
    `nomor_dokumen` VARCHAR(120) NULL,
    `file_url` TEXT NOT NULL,
    `nama_file` VARCHAR(255) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `villa_documents_id_villa_idx`(`id_villa`),
    PRIMARY KEY (`id_document`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `villa` ADD CONSTRAINT `villa_id_pengelola_fkey` FOREIGN KEY (`id_pengelola`) REFERENCES `users`(`id_user`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `villa_documents` ADD CONSTRAINT `villa_documents_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa`(`id_villa`) ON DELETE CASCADE ON UPDATE CASCADE;
