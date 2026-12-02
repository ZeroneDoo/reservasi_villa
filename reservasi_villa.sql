-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               8.0.30 - MySQL Community Server - GPL
-- Server OS:                    Win64
-- HeidiSQL Version:             12.1.0.6537
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Dumping database structure for reservasi_villa
CREATE DATABASE IF NOT EXISTS `reservasi_villa` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `reservasi_villa`;

-- Dumping structure for table reservasi_villa.conversations
CREATE TABLE IF NOT EXISTS `conversations` (
  `id_conversation` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_customer` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_pengelola` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_villa` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id_conversation`),
  UNIQUE KEY `conversations_id_customer_id_pengelola_id_villa_key` (`id_customer`,`id_pengelola`,`id_villa`),
  KEY `conversations_id_pengelola_updated_at_idx` (`id_pengelola`,`updated_at`),
  KEY `conversations_id_villa_fkey` (`id_villa`),
  CONSTRAINT `conversations_id_customer_fkey` FOREIGN KEY (`id_customer`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `conversations_id_pengelola_fkey` FOREIGN KEY (`id_pengelola`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `conversations_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa` (`id_villa`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.conversations: ~10 rows (approximately)
INSERT IGNORE INTO `conversations` (`id_conversation`, `id_customer`, `id_pengelola`, `id_villa`, `created_at`, `updated_at`) VALUES
	('cmx0u2mb60013ys8yl7f5a2zi', 'cmx0u2m550004ys8ynjzfnaho', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx0u2m9h000tys8ypb1pq8rs', '2026-11-28 19:58:57.906', '2026-11-28 19:58:57.906'),
	('cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx0u2m9h000tys8ypb1pq8rs', '2026-11-30 01:39:08.539', '2026-11-30 02:45:03.198'),
	('cmx3bwdjm0000ds8ypmblnbth', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx0u2m8t000lys8y18l5zfnz', '2026-11-30 13:53:32.050', '2026-11-30 13:54:51.816'),
	('cmx434tao0000ms8yjxtyufbe', 'cmx3c4tel0008ds8yypldla3n', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx0u2m96000pys8yt5mzj1kw', '2026-12-01 02:35:55.344', '2026-12-01 12:04:15.816'),
	('cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx0u2m9h000tys8ypb1pq8rs', '2026-12-01 02:39:00.433', '2026-12-01 08:46:58.930'),
	('cmx4oma9h001oms8y29oxoy3w', 'cmx4oidw2001lms8yyixrqj7e', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx0u2m9h000tys8ypb1pq8rs', '2026-12-01 12:37:22.421', '2026-12-01 15:26:48.789'),
	('cmx4xfdzq0026ms8ytifuqsf9', 'cmx4oidw2001lms8yyixrqj7e', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx0u2m96000pys8yt5mzj1kw', '2026-12-01 16:43:57.206', '2026-12-01 16:45:44.408'),
	('cmx5rv4aq0008ck8yuwyynawv', 'cmx4oidw2001lms8yyixrqj7e', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx5el0hh0000ck8yq4ic0qi4', '2026-12-02 06:55:59.618', '2026-12-02 06:57:10.267'),
	('cmx5vhqn9001ack8y37lvh0uy', 'cmx4oidw2001lms8yyixrqj7e', 'cmx5upuz0000uck8y44dj10v0', 'cmx5v6vgc0010ck8yte99wr9i', '2026-12-02 08:37:33.861', '2026-12-02 08:37:33.861'),
	('cmx5vid8n001bck8ywoube5o5', 'cmx4oidw2001lms8yyixrqj7e', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx0u2m8t000lys8y18l5zfnz', '2026-12-02 08:38:03.143', '2026-12-02 08:38:03.143');

-- Dumping structure for table reservasi_villa.facilities
CREATE TABLE IF NOT EXISTS `facilities` (
  `id_fasilitas` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama_fasilitas` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_fasilitas`),
  UNIQUE KEY `facilities_nama_fasilitas_key` (`nama_fasilitas`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.facilities: ~8 rows (approximately)
INSERT IGNORE INTO `facilities` (`id_fasilitas`, `nama_fasilitas`, `icon`) VALUES
	('cmx0u2m6y000dys8yu7u04irr', 'Kolam Renang Pribadi', 'waves'),
	('cmx0u2m76000eys8ybp1rnrcr', 'WiFi Cepat', 'wifi'),
	('cmx0u2m7e000fys8yu2lieu3h', 'Area BBQ', 'flame'),
	('cmx0u2m7m000gys8y7592oxwd', 'Dapur Lengkap', 'utensils'),
	('cmx0u2m7t000hys8yvuf2s1m2', 'Parkir Gratis', 'car'),
	('cmx0u2m81000iys8yweduy7gp', 'AC', 'wind'),
	('cmx0u2m88000jys8y1fxva07w', 'Air Hangat', 'droplets'),
	('cmx0u2m8f000kys8ybisrxpop', 'Pemandangan Alam', 'trees');

-- Dumping structure for table reservasi_villa.messages
CREATE TABLE IF NOT EXISTS `messages` (
  `id_message` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_conversation` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_pengirim` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_offer` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pesan` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipe_pesan` enum('TEXT','PRICE_OFFER','SYSTEM_NOTIFICATION') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TEXT',
  `status_baca` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id_message`),
  UNIQUE KEY `messages_id_offer_key` (`id_offer`),
  KEY `messages_id_conversation_created_at_idx` (`id_conversation`,`created_at`),
  KEY `messages_id_pengirim_fkey` (`id_pengirim`),
  CONSTRAINT `messages_id_conversation_fkey` FOREIGN KEY (`id_conversation`) REFERENCES `conversations` (`id_conversation`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `messages_id_offer_fkey` FOREIGN KEY (`id_offer`) REFERENCES `price_offers` (`id_offer`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `messages_id_pengirim_fkey` FOREIGN KEY (`id_pengirim`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.messages: ~84 rows (approximately)
INSERT IGNORE INTO `messages` (`id_message`, `id_conversation`, `id_pengirim`, `id_offer`, `pesan`, `tipe_pesan`, `status_baca`, `created_at`) VALUES
	('cmx0u2mbh0014ys8ytw6em4jm', 'cmx0u2mb60013ys8yl7f5a2zi', 'cmx0u2m550004ys8ynjzfnaho', NULL, 'Halo Pak Budi, apakah untuk menginap 3 malam bisa mendapat harga khusus?', 'TEXT', 1, '2026-11-28 19:58:57.917'),
	('cmx0u2mc00016ys8y048k26c8', 'cmx0u2mb60013ys8yl7f5a2zi', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx0u2mbs0015ys8yktzr7e7b', 'Penawaran harga khusus: Rp850.000 / malam', 'PRICE_OFFER', 0, '2026-11-28 19:58:57.936'),
	('cmx2lo4850006988yf1m3tc12', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'halo', 'TEXT', 1, '2026-11-30 01:39:16.709'),
	('cmx2loj6e0007988yu978j11u', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'villa ini buat tanggal 27 desember masih ada ga pak?', 'TEXT', 1, '2026-11-30 01:39:36.086'),
	('cmx2lvwjf0008988yd263j6eu', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'tes', 'TEXT', 1, '2026-11-30 01:45:19.995'),
	('cmx2n0bl10009988yonn0rvyc', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'tes', 'TEXT', 1, '2026-11-30 02:16:45.733'),
	('cmx2n0fxt000a988yvgktd28u', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'p', 'TEXT', 1, '2026-11-30 02:16:51.377'),
	('cmx2n0h0l000b988yxg190n4k', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'pp', 'TEXT', 1, '2026-11-30 02:16:52.773'),
	('cmx2n0hi1000c988yaq50fsdq', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'p', 'TEXT', 1, '2026-11-30 02:16:53.401'),
	('cmx2n0hxy000d988ypqd1sch7', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'p', 'TEXT', 1, '2026-11-30 02:16:53.974'),
	('cmx2n0iec000e988yjs82ibwt', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'p', 'TEXT', 1, '2026-11-30 02:16:54.564'),
	('cmx2nvwt5000f988ybv59v5au', 'cmx2lnxx70005988yka0ta3t8', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'iya hallo, ada kak', 'TEXT', 1, '2026-11-30 02:41:19.577'),
	('cmx2nwc48000g988y7z2r4684', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'ok min', 'TEXT', 1, '2026-11-30 02:41:39.416'),
	('cmx2nwhr4000h988yhxchlfhp', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'kalo gitu saya mau nyoba min', 'TEXT', 1, '2026-11-30 02:41:46.720'),
	('cmx2nwy3a000i988ytrlvmx9m', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'hallo min', 'TEXT', 1, '2026-11-30 02:42:07.894'),
	('cmx2nxa0f000j988yhdwrfl9o', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'kalo harganya di turunin lagi bisa ga min?', 'TEXT', 1, '2026-11-30 02:42:23.343'),
	('cmx2nxd55000k988yljy695jn', 'cmx2lnxx70005988yka0ta3t8', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'oh iya boleh', 'TEXT', 1, '2026-11-30 02:42:27.401'),
	('cmx2nxr8e000m988yxkt9new1', 'cmx2lnxx70005988yka0ta3t8', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx2nxr89000l988ymllvueeb', 'Penawaran harga khusus: Rp 800.000 / malam', 'PRICE_OFFER', 1, '2026-11-30 02:42:45.662'),
	('cmx2ny23a000n988yp8vdfjc3', 'cmx2lnxx70005988yka0ta3t8', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'paling kita bisa ngasih nya di harga segitu udah net ya kak.', 'TEXT', 1, '2026-11-30 02:42:59.734'),
	('cmx2ny5fu000o988yw0lubh8g', 'cmx2lnxx70005988yka0ta3t8', 'cmx1eulii0004co8yl3imq8ch', NULL, 'Customer menyetujui penawaran harga khusus.', 'SYSTEM_NOTIFICATION', 1, '2026-11-30 02:43:04.074'),
	('cmx2o0pck000p988yvfhg41ap', 'cmx2lnxx70005988yka0ta3t8', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'ok diunggu ya kak', 'TEXT', 1, '2026-11-30 02:45:03.188'),
	('cmx3bwjwg0001ds8ypds5v63z', 'cmx3bwdjm0000ds8ypmblnbth', 'cmx1eulii0004co8yl3imq8ch', NULL, 'p', 'TEXT', 1, '2026-11-30 13:53:40.288'),
	('cmx3bwmsk0002ds8ylw8nq5l8', 'cmx3bwdjm0000ds8ypmblnbth', 'cmx1eulii0004co8yl3imq8ch', NULL, 'turun harga', 'TEXT', 1, '2026-11-30 13:53:44.036'),
	('cmx3bwuma0003ds8y2tmmu3zh', 'cmx3bwdjm0000ds8ypmblnbth', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'ok', 'TEXT', 1, '2026-11-30 13:53:54.178'),
	('cmx3bxewx0005ds8y7108i4hw', 'cmx3bwdjm0000ds8ypmblnbth', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx3bxewq0004ds8yoc1ets08', 'Penawaran harga khusus: Rp 1.000.000 / malam', 'PRICE_OFFER', 1, '2026-11-30 13:54:20.481'),
	('cmx3bxmub0006ds8ywzn31dr3', 'cmx3bwdjm0000ds8ypmblnbth', 'cmx1eulii0004co8yl3imq8ch', NULL, 'Customer menyetujui penawaran harga khusus.', 'SYSTEM_NOTIFICATION', 1, '2026-11-30 13:54:30.755'),
	('cmx3by32u0007ds8yucxlq05t', 'cmx3bwdjm0000ds8ypmblnbth', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'sip wok', 'TEXT', 1, '2026-11-30 13:54:51.798'),
	('cmx434xjj0001ms8yu4xys5g7', 'cmx434tao0000ms8yjxtyufbe', 'cmx3c4tel0008ds8yypldla3n', NULL, 'p', 'TEXT', 1, '2026-12-01 02:36:00.847'),
	('cmx434y3k0002ms8ys4ycrfuh', 'cmx434tao0000ms8yjxtyufbe', 'cmx3c4tel0008ds8yypldla3n', NULL, 'nego', 'TEXT', 1, '2026-12-01 02:36:01.568'),
	('cmx4356tw0003ms8ykcw06ia7', 'cmx434tao0000ms8yjxtyufbe', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'g.', 'TEXT', 1, '2026-12-01 02:36:12.884'),
	('cmx435bk60005ms8ytm9dzueu', 'cmx434tao0000ms8yjxtyufbe', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx435bk00004ms8yo0rgic67', 'Penawaran harga khusus: Rp 1.062.000 / malam', 'PRICE_OFFER', 1, '2026-12-01 02:36:19.014'),
	('cmx435g780006ms8yhks34kh6', 'cmx434tao0000ms8yjxtyufbe', 'cmx3c4tel0008ds8yypldla3n', NULL, 'Customer menyetujui penawaran harga khusus.', 'SYSTEM_NOTIFICATION', 1, '2026-12-01 02:36:25.028'),
	('cmx4fwwl4000kms8yji6lin6l', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'hallo', 'TEXT', 1, '2026-12-01 08:33:41.368'),
	('cmx4fxe6h000lms8yfdld93e1', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'iya hallo, ada apa kak', 'TEXT', 1, '2026-12-01 08:34:04.169'),
	('cmx4fxueg000mms8ytl2ufpzw', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'p', 'TEXT', 1, '2026-12-01 08:34:25.192'),
	('cmx4g2vs1000nms8y77qcpo43', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'p', 'TEXT', 1, '2026-12-01 08:38:20.257'),
	('cmx4g37sm000oms8yh599gcha', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'dengan siapa dimana?', 'TEXT', 1, '2026-12-01 08:38:35.830'),
	('cmx4g3eqm000pms8yeypvr1wy', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'kebalik', 'TEXT', 1, '2026-12-01 08:38:44.830'),
	('cmx4gb6zr000rms8y3zfm7vgl', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx4gb6zk000qms8ym3y35j41', 'Penawaran harga khusus: Rp 720.000 / malam', 'PRICE_OFFER', 1, '2026-12-01 08:44:48.039'),
	('cmx4gbsza000sms8ye8w1pys4', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'Customer menolak penawaran harga khusus.', 'SYSTEM_NOTIFICATION', 1, '2026-12-01 08:45:16.535'),
	('cmx4gcmkz000tms8ysigrre6v', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'maap min, gajadi', 'TEXT', 1, '2026-12-01 08:45:54.899'),
	('cmx4gcp3p000ums8yc8ykm4r0', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'saya udah kaya', 'TEXT', 1, '2026-12-01 08:45:58.166'),
	('cmx4gcs2v000vms8ylhxr9l5t', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'buseh', 'TEXT', 1, '2026-12-01 08:46:02.023'),
	('cmx4gcwnr000wms8y7oymd9q8', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'sombong bener', 'TEXT', 1, '2026-12-01 08:46:07.959'),
	('cmx4gdfh5000xms8y06vdhz29', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'hehehe', 'TEXT', 1, '2026-12-01 08:46:32.345'),
	('cmx4gdjbr000yms8y2osm2m5w', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'maap min', 'TEXT', 1, '2026-12-01 08:46:37.335'),
	('cmx4gdk9r000zms8ylmx0vrs0', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'asdasd', 'TEXT', 1, '2026-12-01 08:46:38.560'),
	('cmx4gdmq80010ms8yenivl9d0', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'asdadsa', 'TEXT', 1, '2026-12-01 08:46:41.744'),
	('cmx4gdn910011ms8yqwzh61we', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'asdasd', 'TEXT', 1, '2026-12-01 08:46:42.421'),
	('cmx4gdnvt0012ms8ydjvqfbi2', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'asd', 'TEXT', 1, '2026-12-01 08:46:43.241'),
	('cmx4gdo8j0013ms8yg4ipqrzh', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'asd', 'TEXT', 1, '2026-12-01 08:46:43.699'),
	('cmx4gdoks0014ms8ykxsgk9h8', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'asd', 'TEXT', 1, '2026-12-01 08:46:44.140'),
	('cmx4gdouh0015ms8y20yf7i3g', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'asd', 'TEXT', 1, '2026-12-01 08:46:44.489'),
	('cmx4gdp4r0016ms8yaegwy5q7', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'asd', 'TEXT', 1, '2026-12-01 08:46:44.859'),
	('cmx4gdpgc0017ms8yjqxndh2g', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'asd', 'TEXT', 1, '2026-12-01 08:46:45.276'),
	('cmx4gdrpo0018ms8ysdk005vc', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'asd', 'TEXT', 1, '2026-12-01 08:46:48.204'),
	('cmx4gds290019ms8yu3djkxln', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'asdasd', 'TEXT', 1, '2026-12-01 08:46:48.657'),
	('cmx4gdseq001ams8ywqb3xr6f', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'asdasd', 'TEXT', 1, '2026-12-01 08:46:49.106'),
	('cmx4gdsl2001bms8ye5fhztfz', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'asd', 'TEXT', 1, '2026-12-01 08:46:49.334'),
	('cmx4gdss2001cms8ymr9wb4wt', 'cmx438s410009ms8ynlmayt2u', 'cmx3c4tel0008ds8yypldla3n', NULL, 'asd', 'TEXT', 1, '2026-12-01 08:46:49.586'),
	('cmx4gdzz1001dms8ym8y8yf3l', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'asdsaada', 'TEXT', 1, '2026-12-01 08:46:58.909'),
	('cmx4ku0o8001ems8yfil3npo7', 'cmx434tao0000ms8yjxtyufbe', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'tes', 'TEXT', 1, '2026-12-01 10:51:24.776'),
	('cmx4kueyd001fms8yibn36g6z', 'cmx434tao0000ms8yjxtyufbe', 'cmx3c4tel0008ds8yypldla3n', NULL, 'kenapa bg?', 'TEXT', 1, '2026-12-01 10:51:43.285'),
	('cmx4kuhlp001gms8yqr20789a', 'cmx434tao0000ms8yjxtyufbe', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'gpp', 'TEXT', 1, '2026-12-01 10:51:46.717'),
	('cmx4kujjx001hms8y75lrkoan', 'cmx434tao0000ms8yjxtyufbe', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'gabut aj', 'TEXT', 1, '2026-12-01 10:51:49.245'),
	('cmx4nfpdh001ims8y8fb3p6y2', 'cmx434tao0000ms8yjxtyufbe', 'cmx3c4tel0008ds8yypldla3n', NULL, 'deymm... 😐', 'TEXT', 1, '2026-12-01 12:04:15.797'),
	('cmx4omehk001pms8y90qgqwic', 'cmx4oma9h001oms8y29oxoy3w', 'cmx4oidw2001lms8yyixrqj7e', NULL, 'p', 'TEXT', 1, '2026-12-01 12:37:27.896'),
	('cmx4omkgb001qms8yd224ince', 'cmx4oma9h001oms8y29oxoy3w', 'cmx4oidw2001lms8yyixrqj7e', NULL, 'bang, mau nego villa yang kmrn dong', 'TEXT', 1, '2026-12-01 12:37:35.627'),
	('cmx4omm66001rms8yk28xq9k5', 'cmx4oma9h001oms8y29oxoy3w', 'cmx4oidw2001lms8yyixrqj7e', NULL, 'kira kria bisa ga?', 'TEXT', 1, '2026-12-01 12:37:37.854'),
	('cmx4on2tl001sms8y2fagvhf7', 'cmx4oma9h001oms8y29oxoy3w', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'oh iya bisa', 'TEXT', 1, '2026-12-01 12:37:59.433'),
	('cmx4on5ae001tms8y9fnp5s5x', 'cmx4oma9h001oms8y29oxoy3w', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'tapi ga banyak ya', 'TEXT', 1, '2026-12-01 12:38:02.630'),
	('cmx4onkj9001vms8yupztkwuk', 'cmx4oma9h001oms8y29oxoy3w', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx4onkj3001ums8yd15svc8g', 'Penawaran harga khusus: Rp 870.000 / malam', 'PRICE_OFFER', 1, '2026-12-01 12:38:22.389'),
	('cmx4onuc3001wms8ygrprmq6u', 'cmx4oma9h001oms8y29oxoy3w', 'cmx4oidw2001lms8yyixrqj7e', NULL, 'Customer menyetujui penawaran harga khusus.', 'SYSTEM_NOTIFICATION', 1, '2026-12-01 12:38:35.091'),
	('cmx4uo6oe0020ms8ys5ewn8fa', 'cmx4oma9h001oms8y29oxoy3w', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx4uo6o4001zms8yo6c6sk6u', 'Penawaran harga khusus: Rp 870.000 / malam', 'PRICE_OFFER', 1, '2026-12-01 15:26:48.782'),
	('cmx4uo8up0021ms8y5ho6ktke', 'cmx4oma9h001oms8y29oxoy3w', 'cmx4oidw2001lms8yyixrqj7e', NULL, 'Customer menyetujui penawaran harga khusus.', 'SYSTEM_NOTIFICATION', 1, '2026-12-01 15:26:51.601'),
	('cmx4xgv3x0027ms8yxykha74e', 'cmx4xfdzq0026ms8ytifuqsf9', 'cmx4oidw2001lms8yyixrqj7e', NULL, 'test', 'TEXT', 1, '2026-12-01 16:45:06.045'),
	('cmx4xhopc0029ms8yhifey5ub', 'cmx4xfdzq0026ms8ytifuqsf9', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx4xhop50028ms8yahg7pqzp', 'Penawaran harga khusus: Rp 1.080.000 / malam', 'PRICE_OFFER', 1, '2026-12-01 16:45:44.400'),
	('cmx4xi837002ams8yuquu7aeo', 'cmx4xfdzq0026ms8ytifuqsf9', 'cmx4oidw2001lms8yyixrqj7e', NULL, 'Customer menyetujui penawaran harga khusus.', 'SYSTEM_NOTIFICATION', 1, '2026-12-01 16:46:09.523'),
	('cmx5rvdpn0009ck8yhbeumg6u', 'cmx5rv4aq0008ck8yuwyynawv', 'cmx4oidw2001lms8yyixrqj7e', NULL, 'misi kak, ini bisa nego lagi ga ya?', 'TEXT', 1, '2026-12-02 06:56:11.820'),
	('cmx5rvt1j000ack8ycnc5ek5q', 'cmx5rv4aq0008ck8yuwyynawv', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'oh iya boleh', 'TEXT', 1, '2026-12-02 06:56:31.687'),
	('cmx5rw29l000cck8ya9nykbmr', 'cmx5rv4aq0008ck8yuwyynawv', 'cmx0u2m4t0002ys8yut4sewiw', 'cmx5rw29f000bck8yjykuhylj', 'Penawaran harga khusus: Rp 1.800.000 / malam', 'PRICE_OFFER', 1, '2026-12-02 06:56:43.641'),
	('cmx5rw5k2000dck8yrk85tdla', 'cmx5rv4aq0008ck8yuwyynawv', 'cmx0u2m4t0002ys8yut4sewiw', NULL, 'paling segitu', 'TEXT', 1, '2026-12-02 06:56:47.906'),
	('cmx5rw7rg000eck8y3a9tylz9', 'cmx5rv4aq0008ck8yuwyynawv', 'cmx4oidw2001lms8yyixrqj7e', NULL, 'Customer menyetujui penawaran harga khusus.', 'SYSTEM_NOTIFICATION', 1, '2026-12-02 06:56:50.764'),
	('cmx5rwmsx000fck8y9c1b6uky', 'cmx5rv4aq0008ck8yuwyynawv', 'cmx4oidw2001lms8yyixrqj7e', NULL, 'oh iya gapapa, makasih ya', 'TEXT', 1, '2026-12-02 06:57:10.257');

-- Dumping structure for table reservasi_villa.notifications
CREATE TABLE IF NOT EXISTS `notifications` (
  `id_notification` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_user` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('OWNER_VERIFICATION','VILLA_MODERATION','SURVEY_UPDATE','NEW_MESSAGE','PRICE_OFFER','RESERVATION_UPDATE','PAYMENT_UPDATE','REVIEW_REMINDER','SYSTEM') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SYSTEM',
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `reference_id` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reference_type` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id_notification`),
  KEY `notifications_id_user_is_read_created_at_idx` (`id_user`,`is_read`,`created_at`),
  CONSTRAINT `notifications_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.notifications: ~14 rows (approximately)
INSERT IGNORE INTO `notifications` (`id_notification`, `id_user`, `type`, `title`, `message`, `reference_id`, `reference_type`, `is_read`, `created_at`) VALUES
	('cmx5qy0dq0004ck8y7jbml1fb', 'cmx4oidw2001lms8yyixrqj7e', 'RESERVATION_UPDATE', 'Check-in Tercatat (RSV-261201-4FA4F7)', 'Status reservasi RSV-261201-4FA4F7 di Lembang Valley Sanctuary Villa diperbarui menjadi Sedang Menginap.', 'cmx4xijdy002bms8yb1c6k521', 'RESERVATION', 0, '2026-12-02 06:30:14.894'),
	('cmx5qy1cx0005ck8yswgtjrad', 'cmx4oidw2001lms8yyixrqj7e', 'REVIEW_REMINDER', 'Masa Menginap Selesai (RSV-261201-4FA4F7)', 'Terima kasih telah menginap di Lembang Valley Sanctuary Villa. Bagikan ulasan pengalaman Anda.', 'cmx4xijdy002bms8yb1c6k521', 'RESERVATION', 0, '2026-12-02 06:30:16.161'),
	('cmx5r43he0007ck8yb2e608x8', 'cmx0u2m4t0002ys8yut4sewiw', 'SYSTEM', 'Ulasan Baru (5/5) untuk Lembang Valley Sanctuary Villa', 'tass memberi rating 5/5: "seru banget, tapi aga horor kalo malem"', 'cmx0u2m96000pys8yt5mzj1kw', 'VILLA', 0, '2026-12-02 06:34:58.850'),
	('cmx5tca0u000kck8y92i074dp', 'cmx0u2m4t0002ys8yut4sewiw', 'RESERVATION_UPDATE', 'Pengajuan Reservasi Baru (RSV-261202-BCF323)', 'tasssss memesan Villa ABCD (04 Des 2026 s.d. 05 Des 2026) - menunggu pembayaran.', 'cmx5tc9r2000ick8ysfwj0dbw', 'RESERVATION', 0, '2026-12-02 07:37:19.806'),
	('cmx5teuw6000nck8ylmie0wl8', 'cmx0u2m4t0002ys8yut4sewiw', 'RESERVATION_UPDATE', 'Pengajuan Reservasi Baru (RSV-261202-CDBAB5)', 'tasssss memesan Villa ABCD (05 Des 2026 s.d. 06 Des 2026) - menunggu pembayaran.', 'cmx5teumw000lck8yqpbtsc6x', 'RESERVATION', 0, '2026-12-02 07:39:20.166'),
	('cmx5udrv9000ock8yni816gt1', 'cmx4oidw2001lms8yyixrqj7e', 'PAYMENT_UPDATE', 'Pembayaran Berhasil (RSV-261202-CDBAB5)', 'Pembayaran reservasi Anda di Villa ABCD telah berhasil dikonfirmasi.', 'cmx5teumw000lck8yqpbtsc6x', 'RESERVATION', 0, '2026-12-02 08:06:29.205'),
	('cmx5udrva000pck8y6bt5vy60', 'cmx0u2m4t0002ys8yut4sewiw', 'RESERVATION_UPDATE', 'Pesanan Baru Masuk (RSV-261202-CDBAB5)', 'tasssss telah memesan dan melunasi reservasi Villa ABCD (05 Des 2026 s.d. 06 Des 2026).', 'cmx5teumw000lck8yqpbtsc6x', 'RESERVATION', 0, '2026-12-02 08:06:29.206'),
	('cmx5uedec000rck8yf3202pwj', 'cmx0u2m4t0002ys8yut4sewiw', 'SURVEY_UPDATE', 'Permintaan Survey Masuk - Villa ABCD', 'tasssss mengajukan jadwal survey ke Villa ABCD pada 02 Des 2026 (14:00-12:00).', 'cmx5ueddt000qck8ywryi6v9h', 'SURVEY_REQUEST', 0, '2026-12-02 08:06:57.108'),
	('cmx5ujfnf000sck8ydbxcgul6', 'cmx1eulii0004co8yl3imq8ch', 'SURVEY_UPDATE', 'Request Survey Diterima (Ciumbuleuit Hillside Pool Villa)', 'Pengajuan survey Anda ke Ciumbuleuit Hillside Pool Villa pada 11 Des 2026 (14:00-12:00) telah diterima oleh Owner.', 'cmx1zuesf0003988yk192s3rb', 'SURVEY_REQUEST', 0, '2026-12-02 08:10:53.307'),
	('cmx5uk6qx000tck8yga4j8hmi', 'cmx4oidw2001lms8yyixrqj7e', 'SURVEY_UPDATE', 'Request Survey Diterima (Villa ABCD)', 'Pengajuan survey Anda ke Villa ABCD pada 02 Des 2026 (14:00-12:00) telah diterima oleh Owner.', 'cmx5ueddt000qck8ywryi6v9h', 'SURVEY_REQUEST', 0, '2026-12-02 08:11:28.425'),
	('cmx5utss3000zck8yw9nm2ww9', 'cmx5upuz0000uck8y44dj10v0', 'OWNER_VERIFICATION', 'Pengajuan Mitra Owner Disetujui', 'Selamat! Akun Anda telah diverifikasi sebagai Mitra Owner VillaStay.', 'cmx5url60000wck8yc1w7s1es', 'OWNER_APPLICATION', 0, '2026-12-02 08:18:56.883'),
	('cmx5v7tec0013ck8y4hk5r0qq', 'cmx5upuz0000uck8y44dj10v0', 'VILLA_MODERATION', 'Properti Vila Vilaan Lolos Moderasi', 'Vila Vilaan kini aktif dan tampil di katalog publik VillaStay.', 'cmx5v6vgc0010ck8yte99wr9i', 'VILLA', 0, '2026-12-02 08:29:50.868'),
	('cmx5vfksl0018ck8ypmo7gx7u', 'cmx4oidw2001lms8yyixrqj7e', 'PAYMENT_UPDATE', 'Pembayaran Berhasil (RSV-261202-FB3E16)', 'Pembayaran reservasi Anda di Vila Vilaan telah berhasil dikonfirmasi.', 'cmx5vf2y40015ck8yqt0l1q1b', 'RESERVATION', 0, '2026-12-02 08:35:52.965'),
	('cmx5vfksl0019ck8y3up0u3a5', 'cmx5upuz0000uck8y44dj10v0', 'RESERVATION_UPDATE', 'Pesanan Baru Masuk (RSV-261202-FB3E16)', 'tasssss telah memesan dan melunasi reservasi Vila Vilaan (03 Des 2026 s.d. 04 Des 2026).', 'cmx5vf2y40015ck8yqt0l1q1b', 'RESERVATION', 0, '2026-12-02 08:35:52.966');

-- Dumping structure for table reservasi_villa.owner_applications
CREATE TABLE IF NOT EXISTS `owner_applications` (
  `id_application` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_user` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama_lengkap` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `no_identitas` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('PENDING','APPROVED','REJECTED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `alasan_penolakan` text COLLATE utf8mb4_unicode_ci,
  `verified_by` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `verified_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id_application`),
  KEY `owner_applications_id_user_status_idx` (`id_user`,`status`),
  KEY `owner_applications_verified_by_fkey` (`verified_by`),
  CONSTRAINT `owner_applications_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `owner_applications_verified_by_fkey` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id_user`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.owner_applications: ~4 rows (approximately)
INSERT IGNORE INTO `owner_applications` (`id_application`, `id_user`, `nama_lengkap`, `no_identitas`, `status`, `alasan_penolakan`, `verified_by`, `verified_at`, `created_at`, `updated_at`) VALUES
	('cmx0u2m630008ys8yu6z5mgeb', 'cmx0u2m4t0002ys8yut4sewiw', 'Budi Santoso', '3273011508850001', 'APPROVED', NULL, 'cmx0u2m490000ys8yqwj0n6id', '2026-11-28 19:58:57.717', '2026-11-28 19:58:57.723', '2026-11-28 19:58:57.723'),
	('cmx0u2m6h000bys8yw9dyp05e', 'cmx0u2m5f0006ys8yvxyli2nw', 'Andi Pratama', '3273022004900002', 'PENDING', NULL, NULL, NULL, '2026-11-28 19:58:57.737', '2026-11-28 19:58:57.737'),
	('cmx5b41rg002dms8yevb7z3og', 'cmx4oidw2001lms8yyixrqj7e', 'Ridho Rizqi Pambudi', '3201929381940001', 'REJECTED', 'dadadasddasdaddasd', 'cmx0u2m490000ys8yqwj0n6id', '2026-12-02 05:25:44.236', '2026-12-01 23:07:02.764', '2026-12-02 05:25:44.257'),
	('cmx5url60000wck8yc1w7s1es', 'cmx5upuz0000uck8y44dj10v0', 'AAAA', '3210192038021006', 'APPROVED', NULL, 'cmx0u2m490000ys8yqwj0n6id', '2026-12-02 08:18:56.852', '2026-12-02 08:17:13.704', '2026-12-02 08:18:56.861');

-- Dumping structure for table reservasi_villa.owner_application_documents
CREATE TABLE IF NOT EXISTS `owner_application_documents` (
  `id_document` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_application` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `jenis_dokumen` enum('KTP','NPWP','PROPERTY_DEED','OTHER') COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_url` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama_file` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id_document`),
  KEY `owner_application_documents_id_application_idx` (`id_application`),
  CONSTRAINT `owner_application_documents_id_application_fkey` FOREIGN KEY (`id_application`) REFERENCES `owner_applications` (`id_application`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.owner_application_documents: ~7 rows (approximately)
INSERT IGNORE INTO `owner_application_documents` (`id_document`, `id_application`, `jenis_dokumen`, `file_url`, `nama_file`, `created_at`) VALUES
	('cmx0u2m650009ys8yle0alxwg', 'cmx0u2m630008ys8yu6z5mgeb', 'KTP', 'https://example.com/docs/ktp-budi.pdf', 'ktp-budi.pdf', '2026-11-28 19:58:57.723'),
	('cmx0u2m65000ays8y3utc3fht', 'cmx0u2m630008ys8yu6z5mgeb', 'PROPERTY_DEED', 'https://example.com/docs/shm-villa.pdf', 'shm-villa.pdf', '2026-11-28 19:58:57.723'),
	('cmx0u2m6i000cys8ydb1fsjba', 'cmx0u2m6h000bys8yw9dyp05e', 'KTP', 'https://example.com/docs/ktp-andi.pdf', 'ktp-andi.pdf', '2026-11-28 19:58:57.737'),
	('cmx5b41rm002ems8yevk47fbs', 'cmx5b41rg002dms8yevb7z3og', 'KTP', '/uploads/owner-documents/cmx4oidw2001lms8yyixrqj7e-1796166386433-55da30be.jpg', '1014506253565071642.jpg', '2026-12-01 23:07:02.764'),
	('cmx5b41rm002fms8yonpu7r1j', 'cmx5b41rg002dms8yevb7z3og', 'NPWP', '/uploads/owner-documents/cmx4oidw2001lms8yyixrqj7e-1796166417863-6de4a046.jpg', 'baz a ja.jpg', '2026-12-01 23:07:02.764'),
	('cmx5url62000xck8ygor5lmdf', 'cmx5url60000wck8yc1w7s1es', 'KTP', '/uploads/owner-documents/cmx5upuz0000uck8y44dj10v0-1796199412854-8c04af12.png', 'stayly-logo-white.png', '2026-12-02 08:17:13.704'),
	('cmx5url62000yck8y9r04mpih', 'cmx5url60000wck8yc1w7s1es', 'NPWP', '/uploads/owner-documents/cmx5upuz0000uck8y44dj10v0-1796199431269-07d5e320.pdf', 'Contoh_Soal_PSAS_Kelas3_SD.pdf', '2026-12-02 08:17:13.704');

-- Dumping structure for table reservasi_villa.payments
CREATE TABLE IF NOT EXISTS `payments` (
  `id_pembayaran` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_reservasi` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `metode_pembayaran` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `kode_transaksi` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `jumlah_pembayaran` decimal(12,2) NOT NULL,
  `status` enum('PENDING','PAID','FAILED','REFUNDED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `tgl_pembayaran` datetime(3) DEFAULT NULL,
  `bukti_pembayaran` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  `batas_waktu_bayar` datetime(3) DEFAULT NULL,
  `bill_key` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `biller_code` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gateway_provider` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT 'MIDTRANS',
  `kode_bank` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nomor_va` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `qr_code_url` text COLLATE utf8mb4_unicode_ci,
  `qr_string` text COLLATE utf8mb4_unicode_ci,
  `raw_gateway_response` json DEFAULT NULL,
  `status_gateway` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_pembayaran`),
  UNIQUE KEY `payments_kode_transaksi_key` (`kode_transaksi`),
  KEY `payments_id_reservasi_status_idx` (`id_reservasi`,`status`),
  CONSTRAINT `payments_id_reservasi_fkey` FOREIGN KEY (`id_reservasi`) REFERENCES `reservations` (`id_reservasi`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.payments: ~26 rows (approximately)
INSERT IGNORE INTO `payments` (`id_pembayaran`, `id_reservasi`, `metode_pembayaran`, `kode_transaksi`, `jumlah_pembayaran`, `status`, `tgl_pembayaran`, `bukti_pembayaran`, `created_at`, `updated_at`, `batas_waktu_bayar`, `bill_key`, `biller_code`, `gateway_provider`, `kode_bank`, `nomor_va`, `qr_code_url`, `qr_string`, `raw_gateway_response`, `status_gateway`) VALUES
	('cmx0u2mcd0018ys8y0g0yevb6', 'cmx0u2mcb0017ys8yy41luvg2', 'VIRTUAL_ACCOUNT_BCA', 'TRX-261101-SEED01', 2900000.00, 'PAID', '2026-10-05 08:30:00.000', NULL, '2026-11-28 19:58:57.947', '2026-11-28 19:58:57.947', NULL, NULL, NULL, 'MIDTRANS', NULL, NULL, NULL, NULL, NULL, NULL),
	('cmx0vokt00001lg8yzgc3lnam', 'cmx0voksx0000lg8yf8doozka', 'VIRTUAL_ACCOUNT_BCA', 'TRX-261128-811063', 920000.00, 'PENDING', NULL, NULL, '2026-11-28 20:44:02.001', '2026-11-28 20:44:02.001', NULL, NULL, NULL, 'MIDTRANS', NULL, NULL, NULL, NULL, NULL, NULL),
	('cmx1ehp0k0002co8ysp6n7osm', 'cmx1ehp0g0001co8ykwr67vs7', 'VIRTUAL_ACCOUNT_BCA', 'TRX-261129-6C7953', 1334000.00, 'PAID', '2026-11-29 05:31:12.348', NULL, '2026-11-29 05:30:33.568', '2026-11-29 05:31:12.351', NULL, NULL, NULL, 'MIDTRANS', NULL, NULL, NULL, NULL, NULL, NULL),
	('cmx1ghoyc0008co8ywj495eey', 'cmx1ghoy50007co8yxsm3js9z', 'VIRTUAL_ACCOUNT_BCA', 'TRX-261129-73623A', 920000.00, 'PAID', '2026-11-29 06:27:05.904', NULL, '2026-11-29 06:26:32.717', '2026-11-29 06:27:05.907', NULL, NULL, NULL, 'MIDTRANS', NULL, NULL, NULL, NULL, NULL, NULL),
	('cmx1kj9v70001wc8yuva334rz', 'cmx1kj9v10000wc8y6nz27oeo', 'QRIS', 'TRX-261129-48F476', 920000.00, 'PAID', '2026-11-29 08:24:03.053', NULL, '2026-11-29 08:19:44.941', '2026-11-29 08:24:03.060', '2026-11-29 09:19:46.000', NULL, NULL, 'MIDTRANS', 'QRIS', NULL, 'https://api.sandbox.midtrans.com/v2/qris/47f32d33-89c7-48a1-9bde-ad05d3529cae/qr-code', '00020101021226620014COM.GO-JEK.WWW011993600914357371678220210M5737167820303UKE51440014ID.CO.QRIS.WWW0215AID2011592218650303UKE52043705530336054069200005802ID5906Zerone6012FLORES TIMUR61058621362395028A120261129081946PkBws2TFdIID0703A016304F4F4', '{"actions": [{"url": "https://api.sandbox.midtrans.com/v2/qris/47f32d33-89c7-48a1-9bde-ad05d3529cae/qr-code", "name": "generate-qr-code", "method": "GET"}, {"url": "https://merchants-app.sbx.midtrans.com/v4/qris/gopay/A120261129081946PkBws2TFdIID/qr-code", "name": "generate-qr-code-v2", "method": "GET"}], "acquirer": "gopay", "currency": "IDR", "order_id": "TRX-261129-48F476", "qr_string": "00020101021226620014COM.GO-JEK.WWW011993600914357371678220210M5737167820303UKE51440014ID.CO.QRIS.WWW0215AID2011592218650303UKE52043705530336054069200005802ID5906Zerone6012FLORES TIMUR61058621362395028A120261129081946PkBws2TFdIID0703A016304F4F4", "expiry_time": "2026-11-29 16:19:46", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "920000.00", "payment_type": "qris", "status_message": "Qris transaction is created", "transaction_id": "47f32d33-89c7-48a1-9bde-ad05d3529cae", "transaction_time": "2026-11-29 15:19:46", "transaction_status": "pending"}', 'settlement'),
	('cmx1lleq40003wc8yb8vu3loi', 'cmx1lleq00002wc8yplktli06', 'VA_BCA', 'TRX-261129-F291BE', 846400.00, 'PAID', '2026-11-29 08:49:49.048', NULL, '2026-11-29 08:49:24.168', '2026-11-29 08:49:49.052', '2026-11-29 09:49:25.000', NULL, NULL, 'MIDTRANS', 'BCA', '16782064652373115299814', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261129-F291BE", "va_numbers": [{"bank": "bca", "va_number": "16782064652373115299814"}], "expiry_time": "2026-11-29 16:49:25", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "846400.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "2a2745b4-6c25-42b7-9ec2-0b2ad5483c4b", "transaction_time": "2026-11-29 15:49:25", "transaction_status": "pending"}', 'settlement'),
	('cmx1ny7ov0006wc8ykgs7akns', 'cmx1ny7or0005wc8ynnbxam95', 'VA_BRI', 'TRX-261129-F2700B', 920000.00, 'PAID', '2026-11-29 09:56:23.023', NULL, '2026-11-29 09:55:20.812', '2026-11-29 09:56:23.026', '2026-11-29 10:55:21.000', NULL, NULL, 'MIDTRANS', 'BRI', '167827993670009340', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261129-F2700B", "va_numbers": [{"bank": "bri", "va_number": "167827993670009340"}], "expiry_time": "2026-11-29 17:55:21", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "920000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "b1eb3d1e-2387-46b0-b71b-3b421a74b4c0", "transaction_time": "2026-11-29 16:55:21", "transaction_status": "pending"}', 'settlement'),
	('cmx1td79t0008wc8yyz3bezo0', 'cmx1td79o0007wc8ygyqy6596', 'QRIS', 'TRX-261129-A1FAE6', 920000.00, 'PAID', '2026-11-29 12:27:53.453', NULL, '2026-11-29 12:26:58.188', '2026-11-29 12:27:53.455', '2026-11-29 13:26:59.000', NULL, NULL, 'MIDTRANS', 'QRIS', NULL, 'https://api.sandbox.midtrans.com/v2/qris/91ea30a4-599d-44e1-b8f5-facb727f645e/qr-code', '00020101021226620014COM.GO-JEK.WWW011993600914357371678220210M5737167820303UKE51440014ID.CO.QRIS.WWW0215AID2011592218650303UKE52043705530336054069200005802ID5906Zerone6012FLORES TIMUR61058621362395028A120261129122659jCzZIqunJrID0703A016304A735', '{"actions": [{"url": "https://api.sandbox.midtrans.com/v2/qris/91ea30a4-599d-44e1-b8f5-facb727f645e/qr-code", "name": "generate-qr-code", "method": "GET"}, {"url": "https://merchants-app.sbx.midtrans.com/v4/qris/gopay/A120261129122659jCzZIqunJrID/qr-code", "name": "generate-qr-code-v2", "method": "GET"}], "acquirer": "gopay", "currency": "IDR", "order_id": "TRX-261129-A1FAE6", "qr_string": "00020101021226620014COM.GO-JEK.WWW011993600914357371678220210M5737167820303UKE51440014ID.CO.QRIS.WWW0215AID2011592218650303UKE52043705530336054069200005802ID5906Zerone6012FLORES TIMUR61058621362395028A120261129122659jCzZIqunJrID0703A016304A735", "expiry_time": "2026-11-29 20:26:59", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "920000.00", "payment_type": "qris", "status_message": "Qris transaction is created", "transaction_id": "91ea30a4-599d-44e1-b8f5-facb727f645e", "transaction_time": "2026-11-29 19:26:59", "transaction_status": "pending"}', 'settlement'),
	('cmx1z93np0001988yzkoh1du1', 'cmx1z93nl0000988yvydj1g00', 'VA_BNI', 'TRX-261129-E6F563', 1180000.00, 'FAILED', NULL, NULL, '2026-11-29 15:11:44.577', '2026-11-29 15:12:08.005', '2026-11-29 16:11:45.000', NULL, NULL, 'MIDTRANS', 'BNI', '9881678218196410', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261129-E6F563", "va_numbers": [{"bank": "bni", "va_number": "9881678218196410"}], "expiry_time": "2026-11-29 23:11:45", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "1180000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "da7bc207-bf98-41a0-b18b-dae25ae0d9ae", "transaction_time": "2026-11-29 22:11:45", "transaction_status": "pending"}', 'replaced_by_user'),
	('cmx1z9lqi0002988yhxauziv9', 'cmx1z93nl0000988yvydj1g00', 'VA_BRI', 'TRX-261129-4E731B', 1180000.00, 'PAID', '2026-11-29 15:12:35.124', NULL, '2026-11-29 15:12:08.010', '2026-11-29 15:12:35.127', '2026-11-29 16:12:08.000', NULL, NULL, 'MIDTRANS', 'BRI', '167825446193092493', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261129-4E731B", "va_numbers": [{"bank": "bri", "va_number": "167825446193092493"}], "expiry_time": "2026-11-29 23:12:08", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "1180000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "9edb2831-aade-4f32-9030-d6bd6a83c276", "transaction_time": "2026-11-29 22:12:08", "transaction_status": "pending"}', 'settlement'),
	('cmx2o2h38000r988yoslpapdw', 'cmx2o2h33000q988yfgp1ubce', 'VA_BCA', 'TRX-261130-EC2AB7', 920000.00, 'FAILED', NULL, NULL, '2026-11-30 02:46:25.791', '2026-11-30 06:41:02.072', '2026-11-30 03:46:26.000', NULL, NULL, 'MIDTRANS', 'BCA', '16782088291049108507111', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261130-EC2AB7", "va_numbers": [{"bank": "bca", "va_number": "16782088291049108507111"}], "expiry_time": "2026-11-30 10:46:26", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "920000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "c7fc9277-822d-4dba-9345-747af183c7c0", "transaction_time": "2026-11-30 09:46:26", "transaction_status": "pending"}', 'expire'),
	('cmx2wjb2n000t988yzvfmn3nj', 'cmx2wjb2i000s988yx9xcs0li', 'VA_BCA', 'TRX-261130-BC0913', 1450000.00, 'FAILED', NULL, NULL, '2026-11-30 06:43:28.074', '2026-11-30 06:43:39.172', '2026-11-30 07:43:28.000', NULL, NULL, 'MIDTRANS', 'BCA', '16782272231819831985169', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261130-BC0913", "va_numbers": [{"bank": "bca", "va_number": "16782272231819831985169"}], "expiry_time": "2026-11-30 14:43:28", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "1450000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "257703e9-4dfb-491b-aa94-e3b5c4877ee7", "transaction_time": "2026-11-30 13:43:28", "transaction_status": "pending"}', 'cancel'),
	('cmx3c5daa000bds8yea22fbfb', 'cmx3c5da4000ads8yeks05chh', 'QRIS', 'TRX-261130-434131', 1334000.00, 'FAILED', NULL, NULL, '2026-11-30 14:00:31.612', '2026-11-30 14:01:08.249', '2026-11-30 15:00:31.000', NULL, NULL, 'MIDTRANS', 'QRIS', NULL, 'https://api.sandbox.midtrans.com/v2/qris/69f51e7b-1f7d-434a-a7f2-df913a6bbcc4/qr-code', '00020101021226620014COM.GO-JEK.WWW011993600914357371678220210M5737167820303UKE51440014ID.CO.QRIS.WWW0215AID2011592218650303UKE520437055303360540713340005802ID5906Zerone6012FLORES TIMUR61058621362395028A1202611301400317wbcpOXvcXID0703A01630434DD', '{"actions": [{"url": "https://api.sandbox.midtrans.com/v2/qris/69f51e7b-1f7d-434a-a7f2-df913a6bbcc4/qr-code", "name": "generate-qr-code", "method": "GET"}, {"url": "https://merchants-app.sbx.midtrans.com/v4/qris/gopay/A1202611301400317wbcpOXvcXID/qr-code", "name": "generate-qr-code-v2", "method": "GET"}], "acquirer": "gopay", "currency": "IDR", "order_id": "TRX-261130-434131", "qr_string": "00020101021226620014COM.GO-JEK.WWW011993600914357371678220210M5737167820303UKE51440014ID.CO.QRIS.WWW0215AID2011592218650303UKE520437055303360540713340005802ID5906Zerone6012FLORES TIMUR61058621362395028A1202611301400317wbcpOXvcXID0703A01630434DD", "expiry_time": "2026-11-30 22:00:31", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "1334000.00", "payment_type": "qris", "status_message": "Qris transaction is created", "transaction_id": "69f51e7b-1f7d-434a-a7f2-df913a6bbcc4", "transaction_time": "2026-11-30 21:00:31", "transaction_status": "pending"}', 'replaced_by_user'),
	('cmx3c65jz000dds8y4vjlre6f', 'cmx3c5da4000ads8yeks05chh', 'VA_BCA', 'TRX-261130-915FEA', 1334000.00, 'PAID', '2026-11-30 14:01:40.749', NULL, '2026-11-30 14:01:08.255', '2026-11-30 14:01:40.754', '2026-11-30 15:01:08.000', NULL, NULL, 'MIDTRANS', 'BCA', '16782317475246769719226', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261130-915FEA", "va_numbers": [{"bank": "bca", "va_number": "16782317475246769719226"}], "expiry_time": "2026-11-30 22:01:08", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "1334000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "5ab605de-4efa-47b0-955c-27db13354895", "transaction_time": "2026-11-30 21:01:08", "transaction_status": "pending"}', 'settlement'),
	('cmx3cv2lw000gds8y393mwkqa', 'cmx3cv2lr000fds8ya970tw7o', 'VA_BCA', 'TRX-261130-CAB11D', 1450000.00, 'FAILED', NULL, NULL, '2026-11-30 14:20:30.831', '2026-11-30 14:21:59.622', '2026-11-30 15:20:30.000', NULL, NULL, 'MIDTRANS', 'BCA', '16782954004489974153496', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261130-CAB11D", "va_numbers": [{"bank": "bca", "va_number": "16782954004489974153496"}], "expiry_time": "2026-11-30 22:20:30", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "1450000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "319db2e7-6764-4f7f-a12e-2af4ae2891aa", "transaction_time": "2026-11-30 21:20:31", "transaction_status": "pending"}', 'cancel'),
	('cmx4374qu0008ms8yw5yihq6d', 'cmx4374qp0007ms8yk0jeq1bk', 'VA_BCA', 'TRX-261201-6F0B18', 1180000.00, 'PAID', '2026-12-01 02:38:14.459', NULL, '2026-12-01 02:37:43.489', '2026-12-01 02:38:14.462', '2026-12-01 03:37:43.000', NULL, NULL, 'MIDTRANS', 'BCA', '16782711291833977191961', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261201-6F0B18", "va_numbers": [{"bank": "bca", "va_number": "16782711291833977191961"}], "expiry_time": "2026-12-01 10:37:43", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "1180000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "30f79d15-de01-4a6f-82a2-2d0f05692ae4", "transaction_time": "2026-12-01 09:37:43", "transaction_status": "pending"}', 'settlement'),
	('cmx43a460000bms8y73xosuw5', 'cmx43a45y000ams8y8zzp7dz8', 'VA_BCA', 'TRX-261201-9D6207', 920000.00, 'FAILED', NULL, NULL, '2026-12-01 02:40:02.710', '2026-12-01 02:40:18.172', '2026-12-01 03:40:02.000', NULL, NULL, 'MIDTRANS', 'BCA', '16782553361824926667558', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261201-9D6207", "va_numbers": [{"bank": "bca", "va_number": "16782553361824926667558"}], "expiry_time": "2026-12-01 10:40:02", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "920000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "61ba2aa3-1acc-49ac-b3b5-526ca2a8eac2", "transaction_time": "2026-12-01 09:40:02", "transaction_status": "pending"}', 'replaced_by_user'),
	('cmx43ag3j000cms8yozaj9ear', 'cmx43a45y000ams8y8zzp7dz8', 'QRIS', 'TRX-261201-68D217', 920000.00, 'FAILED', NULL, NULL, '2026-12-01 02:40:18.175', '2026-12-01 02:40:30.005', '2026-12-01 03:40:18.000', NULL, NULL, 'MIDTRANS', 'QRIS', NULL, 'https://api.sandbox.midtrans.com/v2/qris/a1094f65-ed29-4782-8578-37081659eed0/qr-code', '00020101021226620014COM.GO-JEK.WWW011993600914357371678220210M5737167820303UKE51440014ID.CO.QRIS.WWW0215AID2011592218650303UKE52043705530336054069200005802ID5906Zerone6012FLORES TIMUR61058621362395028A120261201024018XBK6hrJpFtID0703A016304E2B5', '{"actions": [{"url": "https://api.sandbox.midtrans.com/v2/qris/a1094f65-ed29-4782-8578-37081659eed0/qr-code", "name": "generate-qr-code", "method": "GET"}, {"url": "https://merchants-app.sbx.midtrans.com/v4/qris/gopay/A120261201024018XBK6hrJpFtID/qr-code", "name": "generate-qr-code-v2", "method": "GET"}], "acquirer": "gopay", "currency": "IDR", "order_id": "TRX-261201-68D217", "qr_string": "00020101021226620014COM.GO-JEK.WWW011993600914357371678220210M5737167820303UKE51440014ID.CO.QRIS.WWW0215AID2011592218650303UKE52043705530336054069200005802ID5906Zerone6012FLORES TIMUR61058621362395028A120261201024018XBK6hrJpFtID0703A016304E2B5", "expiry_time": "2026-12-01 10:40:18", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "920000.00", "payment_type": "qris", "status_message": "Qris transaction is created", "transaction_id": "a1094f65-ed29-4782-8578-37081659eed0", "transaction_time": "2026-12-01 09:40:18", "transaction_status": "pending"}', 'cancel'),
	('cmx4oossn001yms8ym1lkhie2', 'cmx4oossi001xms8ymkfdsxdo', 'QRIS', 'TRX-261201-5A2FE6', 920000.00, 'PAID', '2026-12-01 12:39:48.351', NULL, '2026-12-01 12:39:19.746', '2026-12-01 12:39:48.353', '2026-12-01 13:39:20.000', NULL, NULL, 'MIDTRANS', 'QRIS', NULL, 'https://api.sandbox.midtrans.com/v2/qris/5562cca1-408b-488a-9c63-1978f22b40f2/qr-code', '00020101021226620014COM.GO-JEK.WWW011993600914357371678220210M5737167820303UKE51440014ID.CO.QRIS.WWW0215AID2011592218650303UKE52043705530336054069200005802ID5906Zerone6012FLORES TIMUR61058621362395028A120261201123920U25b7PBIpTID0703A0163046C37', '{"actions": [{"url": "https://api.sandbox.midtrans.com/v2/qris/5562cca1-408b-488a-9c63-1978f22b40f2/qr-code", "name": "generate-qr-code", "method": "GET"}, {"url": "https://merchants-app.sbx.midtrans.com/v4/qris/gopay/A120261201123920U25b7PBIpTID/qr-code", "name": "generate-qr-code-v2", "method": "GET"}], "acquirer": "gopay", "currency": "IDR", "order_id": "TRX-261201-5A2FE6", "qr_string": "00020101021226620014COM.GO-JEK.WWW011993600914357371678220210M5737167820303UKE51440014ID.CO.QRIS.WWW0215AID2011592218650303UKE52043705530336054069200005802ID5906Zerone6012FLORES TIMUR61058621362395028A120261201123920U25b7PBIpTID0703A0163046C37", "expiry_time": "2026-12-01 20:39:20", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "920000.00", "payment_type": "qris", "status_message": "Qris transaction is created", "transaction_id": "5562cca1-408b-488a-9c63-1978f22b40f2", "transaction_time": "2026-12-01 19:39:20", "transaction_status": "pending"}', 'settlement'),
	('cmx4vg66p0023ms8y0nmyvysm', 'cmx4vg66h0022ms8y9bp9tovf', 'VA_BCA', 'TRX-261201-2E368A', 870000.00, 'PAID', '2026-12-01 15:49:14.265', NULL, '2026-12-01 15:48:34.505', '2026-12-01 15:49:14.269', '2026-12-01 16:48:35.000', NULL, NULL, 'MIDTRANS', 'BCA', '16782131163705388647235', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261201-2E368A", "va_numbers": [{"bank": "bca", "va_number": "16782131163705388647235"}], "expiry_time": "2026-12-01 23:48:35", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "870000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "d2444867-79b4-4b5e-9d2b-4258675306ae", "transaction_time": "2026-12-01 22:48:35", "transaction_status": "pending"}', 'settlement'),
	('cmx4wcsnx0025ms8yrvla4r2t', 'cmx4wcsnt0024ms8y800ubth5', 'VA_BCA', 'TRX-261201-4B59A9', 920000.00, 'FAILED', NULL, NULL, '2026-12-01 16:13:56.633', '2026-12-01 16:14:01.514', '2026-12-01 17:13:57.000', NULL, NULL, 'MIDTRANS', 'BCA', '16782425402992382250575', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261201-4B59A9", "va_numbers": [{"bank": "bca", "va_number": "16782425402992382250575"}], "expiry_time": "2026-12-02 00:13:57", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "920000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "f8f46ef0-54e3-445c-94b8-f0ce19e5a352", "transaction_time": "2026-12-01 23:13:57", "transaction_status": "pending"}', 'cancel'),
	('cmx4xije2002cms8yhdvf64pj', 'cmx4xijdy002bms8yb1c6k521', 'VA_BRI', 'TRX-261201-019F06', 1080000.00, 'PAID', '2026-12-01 16:47:16.299', NULL, '2026-12-01 16:46:24.166', '2026-12-01 16:47:16.302', '2026-12-01 17:46:25.000', NULL, NULL, 'MIDTRANS', 'BRI', '167821286899493806', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261201-019F06", "va_numbers": [{"bank": "bri", "va_number": "167821286899493806"}], "expiry_time": "2026-12-02 00:46:25", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "1080000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "c6c620ad-10ca-492f-9549-441a3f71ffc7", "transaction_time": "2026-12-01 23:46:25", "transaction_status": "pending"}', 'settlement'),
	('cmx5rx5or000hck8yk6vgotiw', 'cmx5rx5oo000gck8yi2qzdoae', 'VA_BNI', 'TRX-261202-57386D', 1800000.00, 'PAID', '2026-12-02 06:58:14.471', NULL, '2026-12-02 06:57:34.728', '2026-12-02 06:58:14.474', '2026-12-02 07:57:34.000', NULL, NULL, 'MIDTRANS', 'BNI', '9881678245648788', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261202-57386D", "va_numbers": [{"bank": "bni", "va_number": "9881678245648788"}], "expiry_time": "2026-12-02 14:57:34", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "1800000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "54e879a7-c874-4bb4-a513-829a97581805", "transaction_time": "2026-12-02 13:57:35", "transaction_status": "pending"}', 'settlement'),
	('cmx5tc9rg000jck8ylas9tmyt', 'cmx5tc9r2000ick8ysfwj0dbw', 'VA_BCA', 'TRX-261202-64F955', 2000000.00, 'PAID', '2026-12-02 07:37:37.981', NULL, '2026-12-02 07:37:19.454', '2026-12-02 07:37:37.983', '2026-12-02 08:37:19.000', NULL, NULL, 'MIDTRANS', 'BCA', '16782875788664961302801', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261202-64F955", "va_numbers": [{"bank": "bca", "va_number": "16782875788664961302801"}], "expiry_time": "2026-12-02 15:37:19", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "2000000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "46a022bd-b9ba-495b-944e-4fd9f805a0e3", "transaction_time": "2026-12-02 14:37:19", "transaction_status": "pending"}', 'settlement'),
	('cmx5teumz000mck8yge0pxwke', 'cmx5teumw000lck8yqpbtsc6x', 'VA_BRI', 'TRX-261202-03908A', 2000000.00, 'PAID', '2026-12-02 08:06:29.154', NULL, '2026-12-02 07:39:19.832', '2026-12-02 08:06:29.157', '2026-12-02 08:39:20.000', NULL, NULL, 'MIDTRANS', 'BRI', '167821500471888421', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261202-03908A", "va_numbers": [{"bank": "bri", "va_number": "167821500471888421"}], "expiry_time": "2026-12-02 15:39:20", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "2000000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "4fa3ac81-3bad-4a9a-98e9-a92fc906e8a2", "transaction_time": "2026-12-02 14:39:20", "transaction_status": "pending"}', 'settlement'),
	('cmx5vf2y70016ck8yx07ximii', 'cmx5vf2y40015ck8yqt0l1q1b', 'VA_BCA', 'TRX-261202-EBF90F', 736000.00, 'PAID', '2026-12-02 08:35:52.927', NULL, '2026-12-02 08:35:29.836', '2026-12-02 08:35:52.929', '2026-12-02 09:35:30.000', NULL, NULL, 'MIDTRANS', 'BCA', '16782607810723636204494', NULL, NULL, '{"currency": "IDR", "order_id": "TRX-261202-EBF90F", "va_numbers": [{"bank": "bca", "va_number": "16782607810723636204494"}], "expiry_time": "2026-12-02 16:35:30", "merchant_id": "M573716782", "status_code": "201", "fraud_status": "accept", "gross_amount": "736000.00", "payment_type": "bank_transfer", "status_message": "Success, Bank Transfer transaction is created", "transaction_id": "82100813-66ad-44ee-bba9-d136674362b3", "transaction_time": "2026-12-02 15:35:30", "transaction_status": "pending"}', 'settlement');

-- Dumping structure for table reservasi_villa.price_offers
CREATE TABLE IF NOT EXISTS `price_offers` (
  `id_offer` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_conversation` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_pengirim` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `harga_penawaran` decimal(12,2) NOT NULL,
  `catatan` text COLLATE utf8mb4_unicode_ci,
  `status` enum('PENDING','ACCEPTED','REJECTED','EXPIRED','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `berlaku_sampai` datetime(3) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id_offer`),
  KEY `price_offers_id_conversation_status_idx` (`id_conversation`,`status`),
  KEY `price_offers_id_pengirim_fkey` (`id_pengirim`),
  CONSTRAINT `price_offers_id_conversation_fkey` FOREIGN KEY (`id_conversation`) REFERENCES `conversations` (`id_conversation`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `price_offers_id_pengirim_fkey` FOREIGN KEY (`id_pengirim`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.price_offers: ~9 rows (approximately)
INSERT IGNORE INTO `price_offers` (`id_offer`, `id_conversation`, `id_pengirim`, `harga_penawaran`, `catatan`, `status`, `berlaku_sampai`, `created_at`, `updated_at`) VALUES
	('cmx0u2mbs0015ys8yktzr7e7b', 'cmx0u2mb60013ys8yl7f5a2zi', 'cmx0u2m4t0002ys8yut4sewiw', 850000.00, 'Harga khusus menginap minimal 2 malam di hari kerja.', 'PENDING', '2026-11-30 19:58:57.926', '2026-11-28 19:58:57.928', '2026-11-28 19:58:57.928'),
	('cmx2nxr89000l988ymllvueeb', 'cmx2lnxx70005988yka0ta3t8', 'cmx0u2m4t0002ys8yut4sewiw', 800000.00, NULL, 'ACCEPTED', '2026-12-01 02:42:45.648', '2026-11-30 02:42:45.657', '2026-11-30 02:43:04.070'),
	('cmx3bxewq0004ds8yoc1ets08', 'cmx3bwdjm0000ds8ypmblnbth', 'cmx0u2m4t0002ys8yut4sewiw', 1000000.00, NULL, 'ACCEPTED', '2026-12-01 13:54:20.463', '2026-11-30 13:54:20.474', '2026-11-30 13:54:30.747'),
	('cmx435bk00004ms8yo0rgic67', 'cmx434tao0000ms8yjxtyufbe', 'cmx0u2m4t0002ys8yut4sewiw', 1062000.00, NULL, 'ACCEPTED', '2026-12-02 02:36:18.995', '2026-12-01 02:36:19.008', '2026-12-01 02:36:25.023'),
	('cmx4gb6zk000qms8ym3y35j41', 'cmx438s410009ms8ynlmayt2u', 'cmx0u2m4t0002ys8yut4sewiw', 720000.00, NULL, 'REJECTED', '2026-12-02 08:44:48.021', '2026-12-01 08:44:48.032', '2026-12-01 08:45:16.530'),
	('cmx4onkj3001ums8yd15svc8g', 'cmx4oma9h001oms8y29oxoy3w', 'cmx0u2m4t0002ys8yut4sewiw', 870000.00, NULL, 'ACCEPTED', '2026-12-02 12:38:22.374', '2026-12-01 12:38:22.383', '2026-12-01 12:38:35.083'),
	('cmx4uo6o4001zms8yo6c6sk6u', 'cmx4oma9h001oms8y29oxoy3w', 'cmx0u2m4t0002ys8yut4sewiw', 870000.00, NULL, 'ACCEPTED', '2026-12-02 15:26:48.754', '2026-12-01 15:26:48.772', '2026-12-01 15:26:51.594'),
	('cmx4xhop50028ms8yahg7pqzp', 'cmx4xfdzq0026ms8ytifuqsf9', 'cmx0u2m4t0002ys8yut4sewiw', 1080000.00, NULL, 'ACCEPTED', '2026-12-02 16:45:44.372', '2026-12-01 16:45:44.393', '2026-12-01 16:46:09.515'),
	('cmx5rw29f000bck8yjykuhylj', 'cmx5rv4aq0008ck8yuwyynawv', 'cmx0u2m4t0002ys8yut4sewiw', 1800000.00, NULL, 'ACCEPTED', '2026-12-03 06:56:43.621', '2026-12-02 06:56:43.635', '2026-12-02 06:56:50.758');

-- Dumping structure for table reservasi_villa.reservations
CREATE TABLE IF NOT EXISTS `reservations` (
  `id_reservasi` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_user` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_villa` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_offer` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_voucher` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `kode_booking` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tgl_checkin` date NOT NULL,
  `tgl_checkout` date NOT NULL,
  `jumlah_tamu` int NOT NULL,
  `harga_per_malam` decimal(12,2) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  `total_diskon` decimal(12,2) NOT NULL DEFAULT '0.00',
  `total_harga` decimal(12,2) NOT NULL,
  `batas_pembatalan_hari` int NOT NULL,
  `status` enum('PENDING_PAYMENT','CONFIRMED','CHECKED_IN','COMPLETED','CANCELLED','EXPIRED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING_PAYMENT',
  `alasan_pembatalan` text COLLATE utf8mb4_unicode_ci,
  `dibatalkan_oleh` enum('ADMIN','OWNER','CUSTOMER') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cancelled_at` datetime(3) DEFAULT NULL,
  `jumlah_refund` decimal(12,2) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id_reservasi`),
  UNIQUE KEY `reservations_kode_booking_key` (`kode_booking`),
  UNIQUE KEY `reservations_id_offer_key` (`id_offer`),
  KEY `reservations_id_villa_tgl_checkin_tgl_checkout_status_idx` (`id_villa`,`tgl_checkin`,`tgl_checkout`,`status`),
  KEY `reservations_id_user_status_idx` (`id_user`,`status`),
  KEY `reservations_id_voucher_fkey` (`id_voucher`),
  CONSTRAINT `reservations_id_offer_fkey` FOREIGN KEY (`id_offer`) REFERENCES `price_offers` (`id_offer`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `reservations_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `reservations_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa` (`id_villa`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `reservations_id_voucher_fkey` FOREIGN KEY (`id_voucher`) REFERENCES `voucher` (`id_voucher`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.reservations: ~23 rows (approximately)
INSERT IGNORE INTO `reservations` (`id_reservasi`, `id_user`, `id_villa`, `id_offer`, `id_voucher`, `kode_booking`, `tgl_checkin`, `tgl_checkout`, `jumlah_tamu`, `harga_per_malam`, `subtotal`, `total_diskon`, `total_harga`, `batas_pembatalan_hari`, `status`, `alasan_pembatalan`, `dibatalkan_oleh`, `cancelled_at`, `jumlah_refund`, `created_at`, `updated_at`) VALUES
	('cmx0u2mcb0017ys8yy41luvg2', 'cmx0u2m550004ys8ynjzfnaho', 'cmx0u2m8t000lys8y18l5zfnz', NULL, NULL, 'RSV-261101-SEED01', '2026-10-10', '2026-10-12', 6, 1450000.00, 2900000.00, 0.00, 2900000.00, 3, 'COMPLETED', NULL, NULL, NULL, NULL, '2026-11-28 19:58:57.947', '2026-11-28 19:58:57.947'),
	('cmx0voksx0000lg8yf8doozka', 'cmx0u2m550004ys8ynjzfnaho', 'cmx0u2m9h000tys8ypb1pq8rs', NULL, NULL, 'RSV-261128-2606C2', '2026-11-29', '2026-11-30', 2, 920000.00, 920000.00, 0.00, 920000.00, 2, 'PENDING_PAYMENT', NULL, NULL, NULL, NULL, '2026-11-28 20:44:02.001', '2026-11-28 20:44:02.001'),
	('cmx1ehp0g0001co8ykwr67vs7', 'cmx0u2m550004ys8ynjzfnaho', 'cmx0u2m8t000lys8y18l5zfnz', NULL, 'cmx0u2ma4000zys8yhvz9ms5i', 'RSV-261129-0EDD3A', '2026-11-30', '2026-12-01', 8, 1450000.00, 1450000.00, 116000.00, 1334000.00, 3, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-11-29 05:30:33.568', '2026-11-29 05:31:12.361'),
	('cmx1ghoy50007co8yxsm3js9z', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m9h000tys8ypb1pq8rs', NULL, NULL, 'RSV-261129-B26172', '2026-11-30', '2026-12-01', 2, 920000.00, 920000.00, 0.00, 920000.00, 2, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-11-29 06:26:32.717', '2026-11-29 06:27:05.916'),
	('cmx1kj9v10000wc8y6nz27oeo', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m9h000tys8ypb1pq8rs', NULL, NULL, 'RSV-261129-749B07', '2026-12-02', '2026-12-03', 2, 920000.00, 920000.00, 0.00, 920000.00, 2, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-11-29 08:19:44.941', '2026-11-29 08:24:03.075'),
	('cmx1lleq00002wc8yplktli06', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m9h000tys8ypb1pq8rs', NULL, 'cmx0u2ma4000zys8yhvz9ms5i', 'RSV-261129-EAB9F5', '2026-12-03', '2026-12-04', 2, 920000.00, 920000.00, 73600.00, 846400.00, 2, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-11-29 08:49:24.168', '2026-11-29 08:49:49.062'),
	('cmx1ny7or0005wc8ynnbxam95', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m9h000tys8ypb1pq8rs', NULL, NULL, 'RSV-261129-536E06', '2026-12-05', '2026-12-06', 2, 920000.00, 920000.00, 0.00, 920000.00, 2, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-11-29 09:55:20.812', '2026-11-29 09:56:23.036'),
	('cmx1td79o0007wc8ygyqy6596', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m9h000tys8ypb1pq8rs', NULL, NULL, 'RSV-261129-AC9DFA', '2026-12-11', '2026-12-12', 2, 920000.00, 920000.00, 0.00, 920000.00, 2, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-11-29 12:26:58.188', '2026-11-29 12:27:53.465'),
	('cmx1z93nl0000988yvydj1g00', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m96000pys8yt5mzj1kw', NULL, NULL, 'RSV-261129-2D769F', '2026-12-17', '2026-12-18', 2, 1180000.00, 1180000.00, 0.00, 1180000.00, 3, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-11-29 15:11:44.577', '2026-11-29 15:12:35.133'),
	('cmx2o2h33000q988yfgp1ubce', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m9h000tys8ypb1pq8rs', NULL, NULL, 'RSV-261130-2CA9B6', '2027-01-26', '2027-01-27', 2, 920000.00, 920000.00, 0.00, 920000.00, 2, 'EXPIRED', 'Pembayaran expire dari Midtrans Sandbox.', NULL, '2026-11-30 06:41:02.081', NULL, '2026-11-30 02:46:25.791', '2026-11-30 06:41:02.083'),
	('cmx2wjb2i000s988yx9xcs0li', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m8t000lys8y18l5zfnz', NULL, NULL, 'RSV-261130-BBD23A', '2026-12-01', '2026-12-02', 8, 1450000.00, 1450000.00, 0.00, 1450000.00, 3, 'CANCELLED', 'Dibatalkan oleh pelanggan sebelum pembayaran.', NULL, '2026-11-30 06:43:39.185', NULL, '2026-11-30 06:43:28.074', '2026-11-30 06:43:39.191'),
	('cmx3c5da4000ads8yeks05chh', 'cmx3c4tel0008ds8yypldla3n', 'cmx0u2m8t000lys8y18l5zfnz', NULL, 'cmx0u2ma4000zys8yhvz9ms5i', 'RSV-261130-9CCE9E', '2026-12-01', '2026-12-02', 2, 1450000.00, 1450000.00, 116000.00, 1334000.00, 3, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-11-30 14:00:31.612', '2026-11-30 14:01:40.764'),
	('cmx3cv2lr000fds8ya970tw7o', 'cmx3c4tel0008ds8yypldla3n', 'cmx0u2m8t000lys8y18l5zfnz', NULL, NULL, 'RSV-261130-2B8733', '2026-12-03', '2026-12-04', 2, 1450000.00, 1450000.00, 0.00, 1450000.00, 3, 'CANCELLED', 'Dibatalkan oleh pelanggan sebelum pembayaran.', NULL, '2026-11-30 14:21:59.632', NULL, '2026-11-30 14:20:30.831', '2026-11-30 14:21:59.639'),
	('cmx4374qp0007ms8yk0jeq1bk', 'cmx3c4tel0008ds8yypldla3n', 'cmx0u2m96000pys8yt5mzj1kw', NULL, NULL, 'RSV-261201-AF5358', '2026-12-02', '2026-12-03', 2, 1180000.00, 1180000.00, 0.00, 1180000.00, 3, 'COMPLETED', NULL, NULL, NULL, NULL, '2026-12-01 02:37:43.489', '2026-12-01 10:52:17.118'),
	('cmx43a45y000ams8y8zzp7dz8', 'cmx3c4tel0008ds8yypldla3n', 'cmx0u2m9h000tys8ypb1pq8rs', NULL, NULL, 'RSV-261201-F32081', '2027-02-01', '2027-02-02', 2, 920000.00, 920000.00, 0.00, 920000.00, 2, 'CANCELLED', 'Dibatalkan oleh pelanggan sebelum pembayaran.', NULL, '2026-12-01 02:40:30.025', NULL, '2026-12-01 02:40:02.710', '2026-12-01 02:40:30.030'),
	('cmx4oossi001xms8ymkfdsxdo', 'cmx4oidw2001lms8yyixrqj7e', 'cmx0u2m9h000tys8ypb1pq8rs', NULL, NULL, 'RSV-261201-6E5DD0', '2027-01-19', '2027-01-20', 2, 920000.00, 920000.00, 0.00, 920000.00, 2, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-12-01 12:39:19.746', '2026-12-01 12:39:48.360'),
	('cmx4vg66h0022ms8y9bp9tovf', 'cmx4oidw2001lms8yyixrqj7e', 'cmx0u2m9h000tys8ypb1pq8rs', 'cmx4uo6o4001zms8yo6c6sk6u', NULL, 'RSV-261201-B9A858', '2026-12-16', '2026-12-17', 2, 870000.00, 870000.00, 0.00, 870000.00, 2, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-12-01 15:48:34.505', '2026-12-01 15:49:14.279'),
	('cmx4wcsnt0024ms8y800ubth5', 'cmx4oidw2001lms8yyixrqj7e', 'cmx0u2m9h000tys8ypb1pq8rs', NULL, NULL, 'RSV-261201-BCB266', '2026-12-17', '2026-12-18', 2, 920000.00, 920000.00, 0.00, 920000.00, 2, 'CANCELLED', 'Dibatalkan oleh pelanggan sebelum pembayaran.', NULL, '2026-12-01 16:14:01.532', NULL, '2026-12-01 16:13:56.633', '2026-12-01 16:14:01.534'),
	('cmx4xijdy002bms8yb1c6k521', 'cmx4oidw2001lms8yyixrqj7e', 'cmx0u2m96000pys8yt5mzj1kw', 'cmx4xhop50028ms8yahg7pqzp', NULL, 'RSV-261201-4FA4F7', '2026-12-02', '2026-12-03', 2, 1080000.00, 1080000.00, 0.00, 1080000.00, 3, 'COMPLETED', NULL, NULL, NULL, NULL, '2026-12-01 16:46:24.166', '2026-12-02 06:30:16.140'),
	('cmx5rx5oo000gck8yi2qzdoae', 'cmx4oidw2001lms8yyixrqj7e', 'cmx5el0hh0000ck8yq4ic0qi4', 'cmx5rw29f000bck8yjykuhylj', NULL, 'RSV-261202-254834', '2026-12-03', '2026-12-04', 20, 1800000.00, 1800000.00, 0.00, 1800000.00, 5, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-12-02 06:57:34.728', '2026-12-02 06:58:14.486'),
	('cmx5tc9r2000ick8ysfwj0dbw', 'cmx4oidw2001lms8yyixrqj7e', 'cmx5el0hh0000ck8yq4ic0qi4', NULL, NULL, 'RSV-261202-BCF323', '2026-12-04', '2026-12-05', 2, 2000000.00, 2000000.00, 0.00, 2000000.00, 5, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-12-02 07:37:19.454', '2026-12-02 07:37:37.996'),
	('cmx5teumw000lck8yqpbtsc6x', 'cmx4oidw2001lms8yyixrqj7e', 'cmx5el0hh0000ck8yq4ic0qi4', NULL, NULL, 'RSV-261202-CDBAB5', '2026-12-05', '2026-12-06', 20, 2000000.00, 2000000.00, 0.00, 2000000.00, 5, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-12-02 07:39:19.832', '2026-12-02 08:06:29.166'),
	('cmx5vf2y40015ck8yqt0l1q1b', 'cmx4oidw2001lms8yyixrqj7e', 'cmx5v6vgc0010ck8yte99wr9i', NULL, 'cmx0u2ma4000zys8yhvz9ms5i', 'RSV-261202-FB3E16', '2026-12-03', '2026-12-04', 2, 800000.00, 800000.00, 64000.00, 736000.00, 3, 'CONFIRMED', NULL, NULL, NULL, NULL, '2026-12-02 08:35:29.836', '2026-12-02 08:35:52.937');

-- Dumping structure for table reservasi_villa.reviews
CREATE TABLE IF NOT EXISTS `reviews` (
  `id_ulasan` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_reservasi` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_user` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rating` int NOT NULL,
  `komentar` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `tgl_ulasan` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id_ulasan`),
  UNIQUE KEY `reviews_id_reservasi_key` (`id_reservasi`),
  KEY `reviews_id_user_idx` (`id_user`),
  CONSTRAINT `reviews_id_reservasi_fkey` FOREIGN KEY (`id_reservasi`) REFERENCES `reservations` (`id_reservasi`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `reviews_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.reviews: ~2 rows (approximately)
INSERT IGNORE INTO `reviews` (`id_ulasan`, `id_reservasi`, `id_user`, `rating`, `komentar`, `tgl_ulasan`, `created_at`, `updated_at`) VALUES
	('cmx0u2mcd0019ys8y1zbayjuj', 'cmx0u2mcb0017ys8yy41luvg2', 'cmx0u2m550004ys8ynjzfnaho', 5, 'Pemandangan hutan pinusnya juara, udara sangat sejuk dan kolam air hangatnya bersih.', '2026-11-28 19:58:57.947', '2026-11-28 19:58:57.947', '2026-11-28 19:58:57.947'),
	('cmx5r43gp0006ck8yhvetzpql', 'cmx4xijdy002bms8yb1c6k521', 'cmx4oidw2001lms8yyixrqj7e', 5, 'seru banget, tapi aga horor kalo malem', '2026-12-02 06:34:58.825', '2026-12-02 06:34:58.825', '2026-12-02 06:34:58.825');

-- Dumping structure for table reservasi_villa.survey_request
CREATE TABLE IF NOT EXISTS `survey_request` (
  `id_survey` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_user` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_villa` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tanggal_survey` date NOT NULL,
  `waktu_mulai` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `waktu_selesai` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `catatan` text COLLATE utf8mb4_unicode_ci,
  `status` enum('PENDING','APPROVED','REJECTED','COMPLETED','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `alasan_penolakan` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id_survey`),
  KEY `survey_request_id_villa_tanggal_survey_status_idx` (`id_villa`,`tanggal_survey`,`status`),
  KEY `survey_request_id_user_idx` (`id_user`),
  CONSTRAINT `survey_request_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `survey_request_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa` (`id_villa`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.survey_request: ~8 rows (approximately)
INSERT IGNORE INTO `survey_request` (`id_survey`, `id_user`, `id_villa`, `tanggal_survey`, `waktu_mulai`, `waktu_selesai`, `catatan`, `status`, `alasan_penolakan`, `created_at`, `updated_at`) VALUES
	('cmx0u2max0012ys8y7y37exxh', 'cmx0u2m550004ys8ynjzfnaho', 'cmx0u2m96000pys8yt5mzj1kw', '2026-12-05', '10:00', '11:00', 'Ingin melihat langsung area taman belakang dan kapasitas parkir.', 'CANCELLED', NULL, '2026-11-28 19:58:57.897', '2026-11-29 05:16:28.668'),
	('cmx1dzb8y0000co8yr8017pdb', 'cmx0u2m550004ys8ynjzfnaho', 'cmx0u2m9h000tys8ypb1pq8rs', '2026-11-30', '10:00', '11:00', NULL, 'PENDING', NULL, '2026-11-29 05:16:15.922', '2026-11-29 05:16:15.922'),
	('cmx1f35d50006co8y9sh9vck6', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m96000pys8yt5mzj1kw', '2026-11-29', '10:00', '11:00', NULL, 'PENDING', NULL, '2026-11-29 05:47:14.537', '2026-11-29 05:47:14.537'),
	('cmx1zuesf0003988yk192s3rb', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m9h000tys8ypb1pq8rs', '2026-12-11', '14:00', '12:00', NULL, 'APPROVED', NULL, '2026-11-29 15:28:18.783', '2026-12-02 08:10:53.282'),
	('cmx2j5g4w0004988ybggvrpgl', 'cmx1eulii0004co8yl3imq8ch', 'cmx0u2m9h000tys8ypb1pq8rs', '2026-12-03', '14:00', '12:00', NULL, 'PENDING', NULL, '2026-11-30 00:28:46.448', '2026-11-30 00:28:46.448'),
	('cmx3ca44g000eds8ytttsgn50', 'cmx3c4tel0008ds8yypldla3n', 'cmx0u2m8t000lys8y18l5zfnz', '2026-12-01', '14:00', '12:00', NULL, 'REJECTED', 'sedang ada perawatan', '2026-11-30 14:04:13.024', '2026-12-01 10:57:12.332'),
	('cmx4ojd90001nms8ytj14pwz8', 'cmx4oidw2001lms8yyixrqj7e', 'cmx0u2m9h000tys8ypb1pq8rs', '2026-12-03', '14:00', '12:00', NULL, 'APPROVED', NULL, '2026-12-01 12:35:06.324', '2026-12-01 12:36:16.275'),
	('cmx5ueddt000qck8ywryi6v9h', 'cmx4oidw2001lms8yyixrqj7e', 'cmx5el0hh0000ck8yq4ic0qi4', '2026-12-02', '14:00', '12:00', NULL, 'APPROVED', NULL, '2026-12-02 08:06:57.089', '2026-12-02 08:11:28.402');

-- Dumping structure for table reservasi_villa.users
CREATE TABLE IF NOT EXISTS `users` (
  `id_user` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('ADMIN','OWNER','CUSTOMER') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CUSTOMER',
  `status` enum('ACTIVE','SUSPENDED','BANNED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id_user`),
  UNIQUE KEY `users_email_key` (`email`),
  KEY `users_role_status_idx` (`role`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.users: ~8 rows (approximately)
INSERT IGNORE INTO `users` (`id_user`, `email`, `password`, `role`, `status`, `created_at`, `updated_at`) VALUES
	('cmx0u2m490000ys8yqwj0n6id', 'admin@villa.id', '$2b$10$67vpeRLe3tcRtGUnhhzgteGqJaTAb/00cS3xJ/Du6xWz2u0LqMUjq', 'ADMIN', 'ACTIVE', '2026-11-28 19:58:57.658', '2026-11-28 19:58:57.658'),
	('cmx0u2m4t0002ys8yut4sewiw', 'owner@villa.id', '$2b$10$67vpeRLe3tcRtGUnhhzgteGqJaTAb/00cS3xJ/Du6xWz2u0LqMUjq', 'OWNER', 'ACTIVE', '2026-11-28 19:58:57.677', '2026-11-28 19:58:57.677'),
	('cmx0u2m550004ys8ynjzfnaho', 'customer@villa.id', '$2b$10$67vpeRLe3tcRtGUnhhzgteGqJaTAb/00cS3xJ/Du6xWz2u0LqMUjq', 'CUSTOMER', 'ACTIVE', '2026-11-28 19:58:57.689', '2026-11-28 19:58:57.689'),
	('cmx0u2m5f0006ys8yvxyli2nw', 'calon.owner@villa.id', '$2b$10$67vpeRLe3tcRtGUnhhzgteGqJaTAb/00cS3xJ/Du6xWz2u0LqMUjq', 'CUSTOMER', 'ACTIVE', '2026-11-28 19:58:57.699', '2026-11-28 19:58:57.699'),
	('cmx1eulii0004co8yl3imq8ch', 'tes@gmail.com', '$2b$10$bFL04/zx1I7GBPHYrRJuOeYsIpWXG9J.fVqpv0oi3Ngk8u3FRrjCy', 'CUSTOMER', 'ACTIVE', '2026-11-29 05:40:35.562', '2026-11-29 05:40:35.562'),
	('cmx3c4tel0008ds8yypldla3n', 'tos@gmail.com', '$2b$10$8K4wL2Hbs6j.JmrBnorSOuvxvJxdljq56T2OdgrfgHaD8rvKiny4m', 'CUSTOMER', 'ACTIVE', '2026-11-30 14:00:05.853', '2026-11-30 14:00:05.853'),
	('cmx4oidw2001lms8yyixrqj7e', 'tas@gmail.com', '$2b$10$FtuWe5lc7fLEqdf1QhS/xO6L0X1ZdxtAmDdSK4Tr15YYimIa4Xx96', 'CUSTOMER', 'ACTIVE', '2026-12-01 12:34:20.498', '2026-12-02 03:39:14.351'),
	('cmx5upuz0000uck8y44dj10v0', 'a@gmail.com', '$2b$10$kP5FNBZYCspRpRQtZQT4AeWA9KBvyxFgSwdtq/e2x6nS2966xBngO', 'OWNER', 'ACTIVE', '2026-12-02 08:15:53.100', '2026-12-02 08:32:36.260');

-- Dumping structure for table reservasi_villa.user_profiles
CREATE TABLE IF NOT EXISTS `user_profiles` (
  `id_profile` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_user` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `no_hp` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `jenis_kelamin` enum('MALE','FEMALE','OTHER') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar` text COLLATE utf8mb4_unicode_ci,
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id_profile`),
  UNIQUE KEY `user_profiles_id_user_key` (`id_user`),
  CONSTRAINT `user_profiles_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.user_profiles: ~8 rows (approximately)
INSERT IGNORE INTO `user_profiles` (`id_profile`, `id_user`, `nama`, `no_hp`, `jenis_kelamin`, `avatar`, `updated_at`) VALUES
	('cmx0u2m4d0001ys8y05hlvu6k', 'cmx0u2m490000ys8yqwj0n6id', 'Admin Sistem', '081200000001', 'MALE', NULL, '2026-11-28 19:58:57.658'),
	('cmx0u2m4u0003ys8yuunkrvxh', 'cmx0u2m4t0002ys8yut4sewiw', 'Villa Valhalla', '082125662178', 'MALE', '/uploads/avatars/cmx0u2m4t0002ys8yut4sewiw-1796129423255-9f63672e.jpg', '2026-12-02 07:38:49.139'),
	('cmx0u2m560005ys8y8x759b4y', 'cmx0u2m550004ys8ynjzfnaho', 'Siti Rahmawati', '081200000003', 'FEMALE', NULL, '2026-11-28 19:58:57.689'),
	('cmx0u2m5g0007ys8ydx2w089t', 'cmx0u2m5f0006ys8yvxyli2nw', 'Andi Pratama', '081200000004', 'MALE', NULL, '2026-11-28 19:58:57.699'),
	('cmx1eulik0005co8yyk19ko2q', 'cmx1eulii0004co8yl3imq8ch', 'Test', '081231281238', 'MALE', NULL, '2026-11-29 05:40:35.562'),
	('cmx3c4tet0009ds8y912yv942', 'cmx3c4tel0008ds8yypldla3n', 'tos', '0812831823', 'FEMALE', NULL, '2026-11-30 14:00:05.853'),
	('cmx4oidw8001mms8yg72q06cm', 'cmx4oidw2001lms8yyixrqj7e', 'tasssss', '082125662178', 'MALE', '/uploads/avatars/cmx4oidw2001lms8yyixrqj7e-1796194467550-14dd81e7.jpg', '2026-12-02 06:55:44.044'),
	('cmx5upuz7000vck8yt08xmtgp', 'cmx5upuz0000uck8y44dj10v0', 'Aaa', '08215662178', 'MALE', NULL, '2026-12-02 08:15:53.100');

-- Dumping structure for table reservasi_villa.villa
CREATE TABLE IF NOT EXISTS `villa` (
  `id_villa` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_pengelola` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama_villa` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `deskripsi` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `alamat` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `harga_per_malam` decimal(12,2) NOT NULL,
  `kapasitas_tamu` int NOT NULL,
  `jumlah_kamar` int NOT NULL,
  `jumlah_kamar_mandi` int NOT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `batas_pembatalan_hari` int NOT NULL DEFAULT '3',
  `status_verifikasi` enum('PENDING','APPROVED','REJECTED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `alasan_penolakan` text COLLATE utf8mb4_unicode_ci,
  `status` enum('ACTIVE','INACTIVE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  `jam_checkin` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '14:00',
  `jam_checkout` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '12:00',
  PRIMARY KEY (`id_villa`),
  UNIQUE KEY `villa_slug_key` (`slug`),
  KEY `villa_id_pengelola_idx` (`id_pengelola`),
  KEY `villa_status_verifikasi_status_idx` (`status_verifikasi`,`status`),
  KEY `villa_harga_per_malam_kapasitas_tamu_idx` (`harga_per_malam`,`kapasitas_tamu`),
  CONSTRAINT `villa_id_pengelola_fkey` FOREIGN KEY (`id_pengelola`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.villa: ~8 rows (approximately)
INSERT IGNORE INTO `villa` (`id_villa`, `id_pengelola`, `slug`, `nama_villa`, `deskripsi`, `alamat`, `harga_per_malam`, `kapasitas_tamu`, `jumlah_kamar`, `jumlah_kamar_mandi`, `latitude`, `longitude`, `batas_pembatalan_hari`, `status_verifikasi`, `alasan_penolakan`, `status`, `created_at`, `updated_at`, `jam_checkin`, `jam_checkout`) VALUES
	('cmx0u2m8t000lys8y18l5zfnz', 'cmx0u2m4t0002ys8yut4sewiw', 'dago-pine-resort-villa', 'Dago Pine Resort & Private Villa', 'Villa eksklusif di kawasan Dago Atas Bandung dengan pemandangan hutan pinus, kolam air hangat pribadi, serta akses mudah menuju area wisata kuliner.', 'Jl. Dago Pakar Permai No. 18, Dago Atas, Bandung, Jawa Barat', 1450000.00, 8, 4, 3, -6.85841200, 107.63194500, 3, 'APPROVED', NULL, 'ACTIVE', '2026-11-28 19:58:57.821', '2026-11-28 19:58:57.821', '14:00', '12:00'),
	('cmx0u2m96000pys8yt5mzj1kw', 'cmx0u2m4t0002ys8yut4sewiw', 'lembang-valley-sanctuary', 'Lembang Valley Sanctuary Villa', 'Sanctuary villa luas untuk liburan keluarga besar di Lembang dengan halaman hijau, fasilitas BBQ lengkap, dan udara pegunungan yang sejuk.', 'Jl. Raya Tangkuban Parahu Km. 4, Lembang, Kabupaten Bandung Barat', 1180000.00, 10, 5, 4, -6.81123400, 107.61789000, 3, 'APPROVED', NULL, 'ACTIVE', '2026-11-28 19:58:57.834', '2026-11-28 19:58:57.834', '14:00', '12:00'),
	('cmx0u2m9h000tys8ypb1pq8rs', 'cmx0u2m4t0002ys8yut4sewiw', 'ciumbuleuit-hillside-villa', 'Ciumbuleuit Hillside Pool Villa', 'Villa modern minimalis di perbukitan Ciumbuleuit dengan kolam renang pribadi, koneksi internet berkecepatan tinggi, dan lokasi strategis dekat pusat kota.', 'Jl. Bukit Indah Ciumbuleuit No. 42, Cidadap, Kota Bandung', 920000.00, 6, 3, 2, -6.86712300, 107.60543200, 2, 'APPROVED', NULL, 'ACTIVE', '2026-11-28 19:58:57.845', '2026-12-01 06:57:32.389', '14:00', '12:00'),
	('cmx0u2m9s000xys8y94co026n', 'cmx0u2m4t0002ys8yut4sewiw', 'pangalengan-lakefront-cabin', 'Pangalengan Lakefront Wooden Cabin', 'Kabin kayu tepi danau Situ Cileunca dengan dermaga pribadi dan suasana tenang untuk beristirahat jauh dari keramaian.', 'Jl. Situ Cileunca, Warnasari, Pangalengan, Kabupaten Bandung', 1350000.00, 6, 3, 2, NULL, NULL, 5, 'PENDING', NULL, 'INACTIVE', '2026-11-28 19:58:57.856', '2026-12-01 06:56:41.070', '14:00', '12:00'),
	('cmx4dbf6n000dms8yraoqyamz', 'cmx0u2m4t0002ys8yut4sewiw', 'villa-test-bogor', 'Villa Test Bogor', 'villa dengan pemandangan langsung menuju gunung salak', 'Jl. abc, Kec. aac, kabupaten bogor, jawa barat', 2000000.00, 20, 5, 4, -6.67376760, 106.87308700, 7, 'REJECTED', 'akta tidak tertera', 'ACTIVE', '2026-12-01 07:20:59.807', '2026-12-02 01:17:51.990', '14:00', '12:00'),
	('cmx4ofr5w001jms8ymprhj69g', 'cmx0u2m4t0002ys8yut4sewiw', 'bsi', 'BSI', 'pemandangan indah bangetttttttttt', 'jl,asdsa, asdsa,dasd,asd,', 2000000.00, 20, 5, 4, -6.35685600, 106.83343650, 3, 'REJECTED', 'akta tidak tertera.', 'ACTIVE', '2026-12-01 12:32:17.732', '2026-12-02 01:17:43.414', '14:00', '12:00'),
	('cmx5el0hh0000ck8yq4ic0qi4', 'cmx0u2m4t0002ys8yut4sewiw', 'villa-abcd', 'Villa ABCD', 'villa dengan view terindah di bogor', 'jl abcd, asdads, bogor, jawa barat', 2000000.00, 20, 4, 3, -6.35685600, 106.83343650, 5, 'APPROVED', NULL, 'ACTIVE', '2026-12-02 00:44:13.109', '2026-12-02 01:17:59.446', '14:00', '12:00'),
	('cmx5v6vgc0010ck8yte99wr9i', 'cmx5upuz0000uck8y44dj10v0', 'vila-vilaan', 'Vila Vilaan', 'tempatnya indah dekar dengan area sungai.', 'jl adssaad, dsadaas, Depok, Jawa Barat', 800000.00, 8, 2, 2, -6.35685600, 106.83343650, 3, 'APPROVED', NULL, 'ACTIVE', '2026-12-02 08:29:06.876', '2026-12-02 08:31:10.769', '14:00', '12:00');

-- Dumping structure for table reservasi_villa.villa_blocked_dates
CREATE TABLE IF NOT EXISTS `villa_blocked_dates` (
  `id_block` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_villa` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tanggal_mulai` date NOT NULL,
  `tanggal_selesai` date NOT NULL,
  `alasan` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id_block`),
  KEY `villa_blocked_dates_id_villa_tanggal_mulai_tanggal_selesai_idx` (`id_villa`,`tanggal_mulai`,`tanggal_selesai`),
  CONSTRAINT `villa_blocked_dates_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa` (`id_villa`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.villa_blocked_dates: ~0 rows (approximately)

-- Dumping structure for table reservasi_villa.villa_facilities
CREATE TABLE IF NOT EXISTS `villa_facilities` (
  `id_villa` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_fasilitas` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `keterangan` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_villa`,`id_fasilitas`),
  KEY `villa_facilities_id_fasilitas_fkey` (`id_fasilitas`),
  CONSTRAINT `villa_facilities_id_fasilitas_fkey` FOREIGN KEY (`id_fasilitas`) REFERENCES `facilities` (`id_fasilitas`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `villa_facilities_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa` (`id_villa`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.villa_facilities: ~36 rows (approximately)
INSERT IGNORE INTO `villa_facilities` (`id_villa`, `id_fasilitas`, `keterangan`) VALUES
	('cmx0u2m8t000lys8y18l5zfnz', 'cmx0u2m6y000dys8yu7u04irr', 'Air hangat tersedia'),
	('cmx0u2m8t000lys8y18l5zfnz', 'cmx0u2m76000eys8ybp1rnrcr', 'Up to 100 Mbps'),
	('cmx0u2m8t000lys8y18l5zfnz', 'cmx0u2m7m000gys8y7592oxwd', NULL),
	('cmx0u2m8t000lys8y18l5zfnz', 'cmx0u2m8f000kys8ybisrxpop', NULL),
	('cmx0u2m96000pys8yt5mzj1kw', 'cmx0u2m76000eys8ybp1rnrcr', NULL),
	('cmx0u2m96000pys8yt5mzj1kw', 'cmx0u2m7e000fys8yu2lieu3h', NULL),
	('cmx0u2m96000pys8yt5mzj1kw', 'cmx0u2m7t000hys8yvuf2s1m2', 'Muat hingga 4 mobil'),
	('cmx0u2m96000pys8yt5mzj1kw', 'cmx0u2m88000jys8y1fxva07w', NULL),
	('cmx0u2m9h000tys8ypb1pq8rs', 'cmx0u2m6y000dys8yu7u04irr', NULL),
	('cmx0u2m9h000tys8ypb1pq8rs', 'cmx0u2m76000eys8ybp1rnrcr', NULL),
	('cmx0u2m9h000tys8ypb1pq8rs', 'cmx0u2m81000iys8yweduy7gp', NULL),
	('cmx4dbf6n000dms8yraoqyamz', 'cmx0u2m6y000dys8yu7u04irr', NULL),
	('cmx4dbf6n000dms8yraoqyamz', 'cmx0u2m76000eys8ybp1rnrcr', NULL),
	('cmx4dbf6n000dms8yraoqyamz', 'cmx0u2m7e000fys8yu2lieu3h', NULL),
	('cmx4dbf6n000dms8yraoqyamz', 'cmx0u2m7m000gys8y7592oxwd', NULL),
	('cmx4dbf6n000dms8yraoqyamz', 'cmx0u2m7t000hys8yvuf2s1m2', NULL),
	('cmx4dbf6n000dms8yraoqyamz', 'cmx0u2m81000iys8yweduy7gp', NULL),
	('cmx4dbf6n000dms8yraoqyamz', 'cmx0u2m88000jys8y1fxva07w', NULL),
	('cmx4dbf6n000dms8yraoqyamz', 'cmx0u2m8f000kys8ybisrxpop', NULL),
	('cmx4ofr5w001jms8ymprhj69g', 'cmx0u2m6y000dys8yu7u04irr', NULL),
	('cmx4ofr5w001jms8ymprhj69g', 'cmx0u2m76000eys8ybp1rnrcr', NULL),
	('cmx4ofr5w001jms8ymprhj69g', 'cmx0u2m7e000fys8yu2lieu3h', NULL),
	('cmx4ofr5w001jms8ymprhj69g', 'cmx0u2m7m000gys8y7592oxwd', NULL),
	('cmx4ofr5w001jms8ymprhj69g', 'cmx0u2m7t000hys8yvuf2s1m2', NULL),
	('cmx4ofr5w001jms8ymprhj69g', 'cmx0u2m81000iys8yweduy7gp', NULL),
	('cmx4ofr5w001jms8ymprhj69g', 'cmx0u2m88000jys8y1fxva07w', NULL),
	('cmx4ofr5w001jms8ymprhj69g', 'cmx0u2m8f000kys8ybisrxpop', NULL),
	('cmx5el0hh0000ck8yq4ic0qi4', 'cmx0u2m6y000dys8yu7u04irr', NULL),
	('cmx5el0hh0000ck8yq4ic0qi4', 'cmx0u2m76000eys8ybp1rnrcr', NULL),
	('cmx5el0hh0000ck8yq4ic0qi4', 'cmx0u2m7m000gys8y7592oxwd', NULL),
	('cmx5el0hh0000ck8yq4ic0qi4', 'cmx0u2m7t000hys8yvuf2s1m2', NULL),
	('cmx5el0hh0000ck8yq4ic0qi4', 'cmx0u2m88000jys8y1fxva07w', NULL),
	('cmx5el0hh0000ck8yq4ic0qi4', 'cmx0u2m8f000kys8ybisrxpop', NULL),
	('cmx5v6vgc0010ck8yte99wr9i', 'cmx0u2m7m000gys8y7592oxwd', NULL),
	('cmx5v6vgc0010ck8yte99wr9i', 'cmx0u2m7t000hys8yvuf2s1m2', NULL),
	('cmx5v6vgc0010ck8yte99wr9i', 'cmx0u2m88000jys8y1fxva07w', NULL);

-- Dumping structure for table reservasi_villa.villa_photos
CREATE TABLE IF NOT EXISTS `villa_photos` (
  `id_foto` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_villa` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `url_foto` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `keterangan` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_thumbnail` tinyint(1) NOT NULL DEFAULT '0',
  `urutan` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id_foto`),
  KEY `villa_photos_id_villa_is_thumbnail_idx` (`id_villa`,`is_thumbnail`),
  CONSTRAINT `villa_photos_id_villa_fkey` FOREIGN KEY (`id_villa`) REFERENCES `villa` (`id_villa`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.villa_photos: ~16 rows (approximately)
INSERT IGNORE INTO `villa_photos` (`id_foto`, `id_villa`, `url_foto`, `keterangan`, `is_thumbnail`, `urutan`) VALUES
	('cmx0u2m8u000mys8yvpie4f47', 'cmx0u2m8t000lys8y18l5zfnz', 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=900&q=80', 'Tampak depan villa dan kolam renang', 1, 0),
	('cmx0u2m8u000nys8y07orivo9', 'cmx0u2m8t000lys8y18l5zfnz', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80', 'Area bersantai luar ruangan', 0, 1),
	('cmx0u2m8u000oys8y4cb6qe6o', 'cmx0u2m8t000lys8y18l5zfnz', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80', 'Ruang keluarga utama', 0, 2),
	('cmx0u2m97000qys8yr4ko4lzn', 'cmx0u2m96000pys8yt5mzj1kw', 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=900&q=80', 'Fasad utama Lembang Valley Sanctuary', 1, 0),
	('cmx0u2m97000rys8y8s8u6uir', 'cmx0u2m96000pys8yt5mzj1kw', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80', 'Teras taman belakang', 0, 1),
	('cmx0u2m97000sys8y84lndffz', 'cmx0u2m96000pys8yt5mzj1kw', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80', 'Kamar tidur utama', 0, 2),
	('cmx0u2m9h000uys8ydzxovzib', 'cmx0u2m9h000tys8ypb1pq8rs', 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=900&q=80', 'Kolam renang dan ruang tamu kaca', 1, 0),
	('cmx0u2m9h000vys8yg2qmjuy8', 'cmx0u2m9h000tys8ypb1pq8rs', 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=900&q=80', 'Eksterior malam hari', 0, 1),
	('cmx0u2m9h000wys8y8x8o7nqr', 'cmx0u2m9h000tys8ypb1pq8rs', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80', 'Ruang makan dan dapur modern', 0, 2),
	('cmx0u2m9t000yys8y1l1e4zso', 'cmx0u2m9s000xys8y94co026n', 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=900&q=80', 'Kabin kayu tepi danau', 1, 0),
	('cmx4ewcgw000ims8yopz05k45', 'cmx4dbf6n000dms8yraoqyamz', '/uploads/villas/1796108652381-beb337bca11e.jpg', 'Pemandangan', 1, 0),
	('cmx4ewcgw000jms8y3vb4vrgh', 'cmx4dbf6n000dms8yraoqyamz', '/uploads/villas/1796108652412-7d6147d2dd46.jpg', '963981495297182644', 0, 1),
	('cmx4ofr65001kms8ygantl486', 'cmx4ofr5w001jms8ymprhj69g', '/uploads/villas/1796128243530-f7ad92b73f84.jpg', 'IMG 0021', 1, 0),
	('cmx5el0hq0001ck8ygnwodm8n', 'cmx5el0hh0000ck8yq4ic0qi4', '/uploads/villas/1796172105269-85ede885929f.jpg', 'parkiran', 1, 0),
	('cmx5el0hq0002ck8yfv9fjjez', 'cmx5el0hh0000ck8yq4ic0qi4', '/uploads/villas/1796172105295-7803aabd08fd.jpg', 'kolam renang', 0, 1),
	('cmx5v6vgi0011ck8yf93v0juu', 'cmx5v6vgc0010ck8yte99wr9i', '/uploads/villas/1796200042563-64606241d3e4.png', 'localhost 3000 owner villas', 1, 0);

-- Dumping structure for table reservasi_villa.voucher
CREATE TABLE IF NOT EXISTS `voucher` (
  `id_voucher` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `kode_voucher` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama_voucher` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipe_diskon` enum('PERCENTAGE','FIXED') COLLATE utf8mb4_unicode_ci NOT NULL,
  `nilai_diskon` decimal(12,2) NOT NULL,
  `maksimal_diskon` decimal(12,2) DEFAULT NULL,
  `minimal_transaksi` decimal(12,2) NOT NULL DEFAULT '0.00',
  `kuota` int NOT NULL,
  `mulai_berlaku` datetime(3) NOT NULL,
  `berakhir_pada` datetime(3) NOT NULL,
  `visibility` enum('PUBLIC','PRIVATE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PUBLIC',
  `status` enum('ACTIVE','INACTIVE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `id_pembuat` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id_voucher`),
  UNIQUE KEY `voucher_kode_voucher_key` (`kode_voucher`),
  KEY `voucher_visibility_status_berakhir_pada_idx` (`visibility`,`status`,`berakhir_pada`),
  KEY `voucher_id_pembuat_fkey` (`id_pembuat`),
  CONSTRAINT `voucher_id_pembuat_fkey` FOREIGN KEY (`id_pembuat`) REFERENCES `users` (`id_user`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.voucher: ~3 rows (approximately)
INSERT IGNORE INTO `voucher` (`id_voucher`, `kode_voucher`, `nama_voucher`, `tipe_diskon`, `nilai_diskon`, `maksimal_diskon`, `minimal_transaksi`, `kuota`, `mulai_berlaku`, `berakhir_pada`, `visibility`, `status`, `id_pembuat`, `created_at`, `updated_at`) VALUES
	('cmx0u2ma4000zys8yhvz9ms5i', 'NEWUSER8', 'Hemat 8% Pengguna Baru', 'PERCENTAGE', 8.00, 200000.00, 500000.00, 100, '2026-11-28 19:58:57.863', '2027-11-28 17:00:00.000', 'PUBLIC', 'ACTIVE', 'cmx0u2m490000ys8yqwj0n6id', '2026-11-28 19:58:57.868', '2026-11-28 19:58:57.868'),
	('cmx0u2mae0010ys8ybqaazuf6', 'VIPNEGO150', 'Kupon Khusus Pelanggan Prioritas Rp150rb', 'FIXED', 150000.00, NULL, 1000000.00, 10, '2026-11-28 19:58:57.863', '2027-11-28 17:00:00.000', 'PRIVATE', 'ACTIVE', 'cmx0u2m490000ys8yqwj0n6id', '2026-11-28 19:58:57.878', '2026-11-28 19:58:57.878'),
	('cmx5vdf260014ck8yhmawcl3p', 'VILLAIN', 'Promo 12.12', 'PERCENTAGE', 5.00, 100000.00, 500000.00, 50, '2026-12-11 08:33:00.000', '2026-12-13 08:34:00.000', 'PUBLIC', 'ACTIVE', 'cmx0u2m490000ys8yqwj0n6id', '2026-12-02 08:34:12.222', '2026-12-02 08:34:12.222');

-- Dumping structure for table reservasi_villa.voucher_assignments
CREATE TABLE IF NOT EXISTS `voucher_assignments` (
  `id_assignment` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_voucher` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_user` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `assigned_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id_assignment`),
  UNIQUE KEY `voucher_assignments_id_voucher_id_user_key` (`id_voucher`,`id_user`),
  KEY `voucher_assignments_id_user_fkey` (`id_user`),
  CONSTRAINT `voucher_assignments_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `voucher_assignments_id_voucher_fkey` FOREIGN KEY (`id_voucher`) REFERENCES `voucher` (`id_voucher`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.voucher_assignments: ~1 rows (approximately)
INSERT IGNORE INTO `voucher_assignments` (`id_assignment`, `id_voucher`, `id_user`, `assigned_at`) VALUES
	('cmx0u2man0011ys8yvsby5502', 'cmx0u2mae0010ys8ybqaazuf6', 'cmx0u2m550004ys8ynjzfnaho', '2026-11-28 19:58:57.887');

-- Dumping structure for table reservasi_villa.voucher_redemptions
CREATE TABLE IF NOT EXISTS `voucher_redemptions` (
  `id_redemption` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_voucher` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_user` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_reservasi` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tanggal_penggunaan` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id_redemption`),
  UNIQUE KEY `voucher_redemptions_id_reservasi_key` (`id_reservasi`),
  KEY `voucher_redemptions_id_voucher_id_user_idx` (`id_voucher`,`id_user`),
  KEY `voucher_redemptions_id_user_fkey` (`id_user`),
  CONSTRAINT `voucher_redemptions_id_reservasi_fkey` FOREIGN KEY (`id_reservasi`) REFERENCES `reservations` (`id_reservasi`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `voucher_redemptions_id_user_fkey` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `voucher_redemptions_id_voucher_fkey` FOREIGN KEY (`id_voucher`) REFERENCES `voucher` (`id_voucher`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa.voucher_redemptions: ~4 rows (approximately)
INSERT IGNORE INTO `voucher_redemptions` (`id_redemption`, `id_voucher`, `id_user`, `id_reservasi`, `tanggal_penggunaan`) VALUES
	('cmx1ehp0l0003co8yuucdn2qr', 'cmx0u2ma4000zys8yhvz9ms5i', 'cmx0u2m550004ys8ynjzfnaho', 'cmx1ehp0g0001co8ykwr67vs7', '2026-11-29 05:30:33.568'),
	('cmx1lleq70004wc8yww2og9p8', 'cmx0u2ma4000zys8yhvz9ms5i', 'cmx1eulii0004co8yl3imq8ch', 'cmx1lleq00002wc8yplktli06', '2026-11-29 08:49:24.168'),
	('cmx3c5dac000cds8y3u38pd5w', 'cmx0u2ma4000zys8yhvz9ms5i', 'cmx3c4tel0008ds8yypldla3n', 'cmx3c5da4000ads8yeks05chh', '2026-11-30 14:00:31.612'),
	('cmx5vf2y80017ck8yb0ic4alc', 'cmx0u2ma4000zys8yhvz9ms5i', 'cmx4oidw2001lms8yyixrqj7e', 'cmx5vf2y40015ck8yqt0l1q1b', '2026-12-02 08:35:29.836');

-- Dumping structure for table reservasi_villa._prisma_migrations
CREATE TABLE IF NOT EXISTS `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table reservasi_villa._prisma_migrations: ~4 rows (approximately)
INSERT IGNORE INTO `_prisma_migrations` (`id`, `checksum`, `finished_at`, `migration_name`, `logs`, `rolled_back_at`, `started_at`, `applied_steps_count`) VALUES
	('0b99f7a6-5227-4504-9000-d9baff49f15d', '4be94e6e9e1816ccc97af2e1062f53a8a0351033eb549e8afd9629c5e955a452', '2026-11-29 06:49:55.809', '20261129064955_add_midtrans_core_api_fields', NULL, NULL, '2026-11-29 06:49:55.774', 1),
	('18ef5c45-a7c8-4f39-81d6-651bc7414f8e', '010985973425038271cd108bb078af76f374c1863e292c8e12f27aa773ce3c4c', '2026-11-29 14:47:23.727', '20261129144723_add_villa_checkin_checkout_time', NULL, NULL, '2026-11-29 14:47:23.663', 1),
	('f02b0b94-3049-4e12-bb55-629a477aaeaf', 'a9d191041d18e731aedce316bf0893e5d37551c3ea90a8afde26b63df6abde59', '2026-11-28 18:30:18.216', '20261128183016_init_villa_reservation_schema', NULL, NULL, '2026-11-28 18:30:16.283', 1),
	('f4cb717b-209b-44fe-831e-1e79d2bddded', 'efa44e500bb7d170f5b37a4763bc654b135317a35edb662ed2661e126f64e3c2', '2026-12-01 23:52:28.919', '20261201235228_add_villa_legal_documents', NULL, NULL, '2026-12-01 23:52:28.680', 1);

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
