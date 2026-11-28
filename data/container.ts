import { PrismaOwnerVerificationRepository } from "./repositories/prisma-owner-verification.repository";
import { PrismaVillaRepository } from "./repositories/prisma-villa.repository";
import { PrismaSurveyRepository } from "./repositories/prisma-survey.repository";
import { PrismaChatRepository } from "./repositories/prisma-chat.repository";
import { PrismaReservationRepository } from "./repositories/prisma-reservation.repository";

import { OwnerVerificationService } from "./services/owner-verification.service";
import { VillaService } from "./services/villa.service";
import { SurveyService } from "./services/survey.service";
import { ChatService } from "./services/chat.service";
import { ReservationService } from "./services/reservation.service";

const ownerVerificationRepository = new PrismaOwnerVerificationRepository();
const villaRepository = new PrismaVillaRepository();
const surveyRepository = new PrismaSurveyRepository();
const chatRepository = new PrismaChatRepository();
const reservationRepository = new PrismaReservationRepository();

export const ownerVerificationService = new OwnerVerificationService(ownerVerificationRepository);
export const villaService = new VillaService(villaRepository);
export const surveyService = new SurveyService(surveyRepository, villaRepository);
export const chatService = new ChatService(chatRepository, villaRepository);
export const reservationService = new ReservationService(reservationRepository, villaRepository);