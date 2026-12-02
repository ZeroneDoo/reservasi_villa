import { PrismaUserRepository } from "./repositories/prisma-user.repository";
import { PrismaOwnerVerificationRepository } from "./repositories/prisma-owner-verification.repository";
import { PrismaVillaRepository } from "./repositories/prisma-villa.repository";
import { PrismaSurveyRepository } from "./repositories/prisma-survey.repository";
import { PrismaChatRepository } from "./repositories/prisma-chat.repository";
import { PrismaReservationRepository } from "./repositories/prisma-reservation.repository";
import { MidtransCoreClient } from "@/infrastructure/payment/midtrans-core.client";

import { AuthService } from "./services/auth.service";
import { OwnerVerificationService } from "./services/owner-verification.service";
import { VillaService } from "./services/villa.service";
import { SurveyService } from "./services/survey.service";
import { ChatService } from "./services/chat.service";
import { ReservationService } from "./services/reservation.service";

import { FonnteWhatsAppClient } from "@/infrastructure/notification/fonnte-whatsapp.client";
import { NotificationDispatcherService } from "./services/notification-dispatcher.service";
import { PrismaReviewRepository } from "./repositories/prisma-review.repository";
import { ReviewService } from "./services/review.service";

const userRepository = new PrismaUserRepository();
const ownerVerificationRepository = new PrismaOwnerVerificationRepository();
const villaRepository = new PrismaVillaRepository();
const surveyRepository = new PrismaSurveyRepository();
const chatRepository = new PrismaChatRepository();
const reservationRepository = new PrismaReservationRepository();

const midtransClient = new MidtransCoreClient();

const fonnteWhatsAppClient = new FonnteWhatsAppClient();
export const notificationDispatcher = new NotificationDispatcherService(
  fonnteWhatsAppClient
);

export const authService = new AuthService(userRepository);
export const ownerVerificationService = new OwnerVerificationService(ownerVerificationRepository);
export const villaService = new VillaService(villaRepository);
export const surveyService = new SurveyService(surveyRepository, villaRepository, notificationDispatcher);
export const chatService = new ChatService(chatRepository, villaRepository);
export const reservationService = new ReservationService(reservationRepository, villaRepository, midtransClient, notificationDispatcher);

const reviewRepository = new PrismaReviewRepository();
export const reviewService = new ReviewService(
  reviewRepository,
  notificationDispatcher
);