import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/infrastructure/database/prisma";
import {
  CreateCustomerAccountInput,
  IUserRepository,
} from "@/data/interfaces/repositories/user-repository.interface";
import { RegisteredUserEntity } from "@/data/models/auth.model";

type UserWithProfile = Prisma.UserGetPayload<{
  include: { profile: true };
}>;

export class PrismaUserRepository implements IUserRepository {
  private mapToEntity(record: UserWithProfile): RegisteredUserEntity {
    return {
      id: record.id,
      email: record.email,
      role: record.role,
      status: record.status,
      fullName: record.profile?.fullName ?? record.email,
      phoneNumber: record.profile?.phoneNumber ?? null,
      gender: record.profile?.gender ?? null,
      createdAt: record.createdAt,
    };
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await prisma.user.count({
      where: { email },
    });
    return count > 0;
  }

  async createCustomer(input: CreateCustomerAccountInput): Promise<RegisteredUserEntity> {
    const created: UserWithProfile = await prisma.user.create({
      data: {
        email: input.email,
        password: input.passwordHash,
        role: "CUSTOMER",
        status: "ACTIVE",
        profile: {
          create: {
            fullName: input.fullName,
            phoneNumber: input.phoneNumber || null,
            gender: input.gender ?? null,
          },
        },
      },
      include: { profile: true },
    });

    return this.mapToEntity(created);
  }
}