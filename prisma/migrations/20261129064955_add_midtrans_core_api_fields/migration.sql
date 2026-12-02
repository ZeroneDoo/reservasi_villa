-- AlterTable
ALTER TABLE `payments` ADD COLUMN `batas_waktu_bayar` DATETIME(3) NULL,
    ADD COLUMN `bill_key` VARCHAR(191) NULL,
    ADD COLUMN `biller_code` VARCHAR(191) NULL,
    ADD COLUMN `gateway_provider` VARCHAR(191) NULL DEFAULT 'MIDTRANS',
    ADD COLUMN `kode_bank` VARCHAR(191) NULL,
    ADD COLUMN `nomor_va` VARCHAR(191) NULL,
    ADD COLUMN `qr_code_url` TEXT NULL,
    ADD COLUMN `qr_string` TEXT NULL,
    ADD COLUMN `raw_gateway_response` JSON NULL,
    ADD COLUMN `status_gateway` VARCHAR(191) NULL;
