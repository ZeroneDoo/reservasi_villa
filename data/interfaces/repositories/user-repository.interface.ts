import { Gender, RegisteredUserEntity } from "@/data/models/auth.model";

export interface CreateCustomerAccountInput {
  email: string;
  passwordHash: string;
  fullName: string;
  phoneNumber?: string;
  gender?: Gender;
}

export interface IUserRepository {
  existsByEmail(email: string): Promise<boolean>;
  createCustomer(input: CreateCustomerAccountInput): Promise<RegisteredUserEntity>;
}