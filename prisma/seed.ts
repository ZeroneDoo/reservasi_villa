import { PrismaClient } from "@/src/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcryptjs";

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Memulai proses seeding database...");

  const defaultPassword = await bcrypt.hash("Password123!", 10);

  // ==========================================
  // 1. USERS & PROFILES
  // ==========================================
  const admin = await prisma.user.upsert({
    where: { email: "admin@villa.id" },
    update: {},
    create: {
      email: "admin@villa.id",
      password: defaultPassword,
      role: "ADMIN",
      status: "ACTIVE",
      profile: {
        create: {
          fullName: "Admin Sistem",
          phoneNumber: "081200000001",
          gender: "MALE",
        },
      },
    },
  });

  const owner = await prisma.user.upsert({
    where: { email: "owner@villa.id" },
    update: {},
    create: {
      email: "owner@villa.id",
      password: defaultPassword,
      role: "OWNER",
      status: "ACTIVE",
      profile: {
        create: {
          fullName: "Budi Santoso",
          phoneNumber: "081200000002",
          gender: "MALE",
        },
      },
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@villa.id" },
    update: {},
    create: {
      email: "customer@villa.id",
      password: defaultPassword,
      role: "CUSTOMER",
      status: "ACTIVE",
      profile: {
        create: {
          fullName: "Siti Rahmawati",
          phoneNumber: "081200000003",
          gender: "FEMALE",
        },
      },
    },
  });

  const pendingOwnerCandidate = await prisma.user.upsert({
    where: { email: "calon.owner@villa.id" },
    update: {},
    create: {
      email: "calon.owner@villa.id",
      password: defaultPassword,
      role: "CUSTOMER",
      status: "ACTIVE",
      profile: {
        create: {
          fullName: "Andi Pratama",
          phoneNumber: "081200000004",
          gender: "MALE",
        },
      },
    },
  });

  // ==========================================
  // 2. OWNER VERIFICATION APPLICATIONS
  // ==========================================
  const existingApprovedApp = await prisma.ownerApplication.findFirst({
    where: { userId: owner.id, status: "APPROVED" },
  });

  if (!existingApprovedApp) {
    await prisma.ownerApplication.create({
      data: {
        userId: owner.id,
        fullName: "Budi Santoso",
        identityNumber: "3273011508850001",
        status: "APPROVED",
        verifiedBy: admin.id,
        verifiedAt: new Date(),
        documents: {
          create: [
            {
              documentType: "KTP",
              fileUrl: "https://example.com/docs/ktp-budi.pdf",
              fileName: "ktp-budi.pdf",
            },
            {
              documentType: "PROPERTY_DEED",
              fileUrl: "https://example.com/docs/shm-villa.pdf",
              fileName: "shm-villa.pdf",
            },
          ],
        },
      },
    });
  }

  const existingPendingApp = await prisma.ownerApplication.findFirst({
    where: { userId: pendingOwnerCandidate.id, status: "PENDING" },
  });

  if (!existingPendingApp) {
    await prisma.ownerApplication.create({
      data: {
        userId: pendingOwnerCandidate.id,
        fullName: "Andi Pratama",
        identityNumber: "3273022004900002",
        status: "PENDING",
        documents: {
          create: [
            {
              documentType: "KTP",
              fileUrl: "https://example.com/docs/ktp-andi.pdf",
              fileName: "ktp-andi.pdf",
            },
          ],
        },
      },
    });
  }

  // ==========================================
  // 3. MASTER FACILITIES
  // ==========================================
  const facilitySeeds = [
    { name: "Kolam Renang Pribadi", icon: "waves" },
    { name: "WiFi Cepat", icon: "wifi" },
    { name: "Area BBQ", icon: "flame" },
    { name: "Dapur Lengkap", icon: "utensils" },
    { name: "Parkir Gratis", icon: "car" },
    { name: "AC", icon: "wind" },
    { name: "Air Hangat", icon: "droplets" },
    { name: "Pemandangan Alam", icon: "trees" },
  ];

  const facilitiesMap: Record<string, string> = {};
  for (const item of facilitySeeds) {
    const facility = await prisma.facility.upsert({
      where: { name: item.name },
      update: { icon: item.icon },
      create: item,
    });
    facilitiesMap[item.name] = facility.id;
  }

  // ==========================================
  // 4. VILLAS (SELARAS DENGAN PROTOTYPE)
  // ==========================================
  const dagoVilla = await prisma.villa.upsert({
    where: { slug: "dago-pine-resort-villa" },
    update: {},
    create: {
      ownerId: owner.id,
      slug: "dago-pine-resort-villa",
      name: "Dago Pine Resort & Private Villa",
      description:
        "Villa eksklusif di kawasan Dago Atas Bandung dengan pemandangan hutan pinus, kolam air hangat pribadi, serta akses mudah menuju area wisata kuliner.",
      address: "Jl. Dago Pakar Permai No. 18, Dago Atas, Bandung, Jawa Barat",
      pricePerNight: 1450000,
      guestCapacity: 8,
      bedroomCount: 4,
      bathroomCount: 3,
      latitude: -6.858412,
      longitude: 107.631945,
      cancellationDeadlineDays: 3,
      verificationStatus: "APPROVED",
      operationalStatus: "ACTIVE",
      photos: {
        create: [
          {
            photoUrl:
              "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=900&q=80",
            caption: "Tampak depan villa dan kolam renang",
            isThumbnail: true,
            sortOrder: 0,
          },
          {
            photoUrl:
              "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80",
            caption: "Area bersantai luar ruangan",
            isThumbnail: false,
            sortOrder: 1,
          },
          {
            photoUrl:
              "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
            caption: "Ruang keluarga utama",
            isThumbnail: false,
            sortOrder: 2,
          },
        ],
      },
      facilities: {
        create: [
          { facilityId: facilitiesMap["Kolam Renang Pribadi"], notes: "Air hangat tersedia" },
          { facilityId: facilitiesMap["WiFi Cepat"], notes: "Up to 100 Mbps" },
          { facilityId: facilitiesMap["Dapur Lengkap"] },
          { facilityId: facilitiesMap["Pemandangan Alam"] },
        ],
      },
    },
  });

  const lembangVilla = await prisma.villa.upsert({
    where: { slug: "lembang-valley-sanctuary" },
    update: {},
    create: {
      ownerId: owner.id,
      slug: "lembang-valley-sanctuary",
      name: "Lembang Valley Sanctuary Villa",
      description:
        "Sanctuary villa luas untuk liburan keluarga besar di Lembang dengan halaman hijau, fasilitas BBQ lengkap, dan udara pegunungan yang sejuk.",
      address: "Jl. Raya Tangkuban Parahu Km. 4, Lembang, Kabupaten Bandung Barat",
      pricePerNight: 1180000,
      guestCapacity: 10,
      bedroomCount: 5,
      bathroomCount: 4,
      latitude: -6.811234,
      longitude: 107.61789,
      cancellationDeadlineDays: 3,
      verificationStatus: "APPROVED",
      operationalStatus: "ACTIVE",
      photos: {
        create: [
          {
            photoUrl:
              "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=900&q=80",
            caption: "Fasad utama Lembang Valley Sanctuary",
            isThumbnail: true,
            sortOrder: 0,
          },
          {
            photoUrl:
              "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
            caption: "Teras taman belakang",
            isThumbnail: false,
            sortOrder: 1,
          },
          {
            photoUrl:
              "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80",
            caption: "Kamar tidur utama",
            isThumbnail: false,
            sortOrder: 2,
          },
        ],
      },
      facilities: {
        create: [
          { facilityId: facilitiesMap["Area BBQ"] },
          { facilityId: facilitiesMap["Parkir Gratis"], notes: "Muat hingga 4 mobil" },
          { facilityId: facilitiesMap["Air Hangat"] },
          { facilityId: facilitiesMap["WiFi Cepat"] },
        ],
      },
    },
  });

  const ciumbuleuitVilla = await prisma.villa.upsert({
    where: { slug: "ciumbuleuit-hillside-villa" },
    update: {},
    create: {
      ownerId: owner.id,
      slug: "ciumbuleuit-hillside-villa",
      name: "Ciumbuleuit Hillside Pool Villa",
      description:
        "Villa modern minimalis di perbukitan Ciumbuleuit dengan kolam renang pribadi, koneksi internet berkecepatan tinggi, dan lokasi strategis dekat pusat kota.",
      address: "Jl. Bukit Indah Ciumbuleuit No. 42, Cidadap, Kota Bandung",
      pricePerNight: 920000,
      guestCapacity: 6,
      bedroomCount: 3,
      bathroomCount: 2,
      latitude: -6.867123,
      longitude: 107.605432,
      cancellationDeadlineDays: 2,
      verificationStatus: "APPROVED",
      operationalStatus: "ACTIVE",
      photos: {
        create: [
          {
            photoUrl:
              "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=900&q=80",
            caption: "Kolam renang dan ruang tamu kaca",
            isThumbnail: true,
            sortOrder: 0,
          },
          {
            photoUrl:
              "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=900&q=80",
            caption: "Eksterior malam hari",
            isThumbnail: false,
            sortOrder: 1,
          },
          {
            photoUrl:
              "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
            caption: "Ruang makan dan dapur modern",
            isThumbnail: false,
            sortOrder: 2,
          },
        ],
      },
      facilities: {
        create: [
          { facilityId: facilitiesMap["Kolam Renang Pribadi"] },
          { facilityId: facilitiesMap["WiFi Cepat"] },
          { facilityId: facilitiesMap["AC"] },
        ],
      },
    },
  });

  // Villa berstatus PENDING untuk menguji fitur moderasi Admin
  await prisma.villa.upsert({
    where: { slug: "pangalengan-lakefront-cabin" },
    update: {},
    create: {
      ownerId: owner.id,
      slug: "pangalengan-lakefront-cabin",
      name: "Pangalengan Lakefront Wooden Cabin",
      description:
        "Kabin kayu tepi danau Situ Cileunca dengan dermaga pribadi dan suasana tenang untuk beristirahat jauh dari keramaian.",
      address: "Jl. Situ Cileunca, Warnasari, Pangalengan, Kabupaten Bandung",
      pricePerNight: 1350000,
      guestCapacity: 6,
      bedroomCount: 3,
      bathroomCount: 2,
      cancellationDeadlineDays: 5,
      verificationStatus: "PENDING",
      operationalStatus: "ACTIVE",
      photos: {
        create: [
          {
            photoUrl:
              "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=900&q=80",
            caption: "Kabin kayu tepi danau",
            isThumbnail: true,
            sortOrder: 0,
          },
        ],
      },
    },
  });

  // ==========================================
  // 5. VOUCHERS (PUBLIC & PRIVATE)
  // ==========================================
  const now = new Date();
  const nextYear = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());

  await prisma.voucher.upsert({
    where: { code: "NEWUSER8" },
    update: {},
    create: {
      code: "NEWUSER8",
      name: "Hemat 8% Pengguna Baru",
      discountType: "PERCENTAGE",
      discountValue: 8,
      maxDiscount: 200000,
      minTransaction: 500000,
      quota: 100,
      validFrom: now,
      validUntil: nextYear,
      visibility: "PUBLIC",
      status: "ACTIVE",
      createdBy: admin.id,
    },
  });

  const privateVoucher = await prisma.voucher.upsert({
    where: { code: "VIPNEGO150" },
    update: {},
    create: {
      code: "VIPNEGO150",
      name: "Kupon Khusus Pelanggan Prioritas Rp150rb",
      discountType: "FIXED",
      discountValue: 150000,
      maxDiscount: null,
      minTransaction: 1000000,
      quota: 10,
      validFrom: now,
      validUntil: nextYear,
      visibility: "PRIVATE",
      status: "ACTIVE",
      createdBy: admin.id,
    },
  });

  await prisma.voucherAssignment.upsert({
    where: {
      voucherId_userId: {
        voucherId: privateVoucher.id,
        userId: customer.id,
      },
    },
    update: {},
    create: {
      voucherId: privateVoucher.id,
      userId: customer.id,
    },
  });

  // ==========================================
  // 6. SAMPLE SURVEY, CONVERSATION & COMPLETED RESERVATION
  // ==========================================
  const futureSurveyDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const surveyDateUTC = new Date(futureSurveyDate.toISOString().slice(0, 10) + "T00:00:00.000Z");

  const existingSurvey = await prisma.surveyRequest.findFirst({
    where: { userId: customer.id, villaId: lembangVilla.id },
  });

  if (!existingSurvey) {
    await prisma.surveyRequest.create({
      data: {
        userId: customer.id,
        villaId: lembangVilla.id,
        surveyDate: surveyDateUTC,
        startTime: "10:00",
        endTime: "11:00",
        notes: "Ingin melihat langsung area taman belakang dan kapasitas parkir.",
        status: "PENDING",
      },
    });
  }

  const conversation = await prisma.conversation.upsert({
    where: {
      customerId_ownerId_villaId: {
        customerId: customer.id,
        ownerId: owner.id,
        villaId: ciumbuleuitVilla.id,
      },
    },
    update: {},
    create: {
      customerId: customer.id,
      ownerId: owner.id,
      villaId: ciumbuleuitVilla.id,
    },
  });

  const existingOffer = await prisma.priceOffer.findFirst({
    where: { conversationId: conversation.id },
  });

  if (!existingOffer) {
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: customer.id,
        content: "Halo Pak Budi, apakah untuk menginap 3 malam bisa mendapat harga khusus?",
        messageType: "TEXT",
      },
    });

    const offer = await prisma.priceOffer.create({
      data: {
        conversationId: conversation.id,
        senderId: owner.id,
        offeredPrice: 850000,
        notes: "Harga khusus menginap minimal 2 malam di hari kerja.",
        status: "PENDING",
        expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
      },
    });

    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: owner.id,
        offerId: offer.id,
        content: "Penawaran harga khusus: Rp850.000 / malam",
        messageType: "PRICE_OFFER",
      },
    });
  }

  await prisma.reservation.upsert({
    where: { bookingCode: "RSV-261101-SEED01" },
    update: {},
    create: {
      userId: customer.id,
      villaId: dagoVilla.id,
      bookingCode: "RSV-261101-SEED01",
      checkInDate: new Date("2026-10-10T00:00:00.000Z"),
      checkOutDate: new Date("2026-10-12T00:00:00.000Z"),
      guestCount: 6,
      pricePerNightSnapshot: 1450000,
      subtotal: 2900000,
      totalDiscount: 0,
      totalPrice: 2900000,
      cancellationDeadlineDays: 3,
      status: "COMPLETED",
      payments: {
        create: {
          paymentMethod: "VIRTUAL_ACCOUNT_BCA",
          transactionCode: "TRX-261101-SEED01",
          amount: 2900000,
          status: "PAID",
          paidAt: new Date("2026-10-05T08:30:00.000Z"),
        },
      },
      review: {
        create: {
          userId: customer.id,
          rating: 5,
          comment:
            "Pemandangan hutan pinusnya juara, udara sangat sejuk dan kolam air hangatnya bersih.",
        },
      },
    },
  });

  console.log("Seeding selesai! Akun uji coba (Password: Password123!):");
  console.log("- Admin    : admin@villa.id");
  console.log("- Owner    : owner@villa.id");
  console.log("- Customer : customer@villa.id");
}

main()
  .catch((e) => {
    console.error("Gagal menjalankan seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });