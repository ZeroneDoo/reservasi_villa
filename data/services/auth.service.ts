import bcrypt from "bcryptjs";
import { RegisterUserDTO } from "@/data/dto/auth.dto";
import { IUserRepository } from "@/data/interfaces/repositories/user-repository.interface";
import { RegisteredUserEntity } from "@/data/models/auth.model";
import { AppError } from "@/lib/errors/app-error";

export class AuthService {
  constructor(private readonly userRepository: IUserRepository) {}

  async registerCustomer(payload: RegisterUserDTO): Promise<RegisteredUserEntity> {
    const normalizedEmail = payload.email.toLowerCase().trim();
    const cleanedName = payload.fullName.trim();

    if (cleanedName.length < 3) {
      throw new AppError("Nama lengkap minimal 3 karakter.", 400);
    }

    const emailTaken = await this.userRepository.existsByEmail(normalizedEmail);
    if (emailTaken) {
      throw new AppError(
        "Email sudah terdaftar. Silakan login atau gunakan alamat email lain.",
        409,
        "EMAIL_ALREADY_EXISTS"
      );
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);

    return this.userRepository.createCustomer({
      email: normalizedEmail,
      passwordHash,
      fullName: cleanedName,
      phoneNumber: payload.phoneNumber?.trim() || undefined,
      gender: payload.gender,
    });
  }
}