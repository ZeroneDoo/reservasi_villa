export type UserRole = "ADMIN" | "OWNER" | "CUSTOMER";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "BANNED";
export type Gender = "MALE" | "FEMALE" | "OTHER";

export interface RegisteredUserEntity {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  fullName: string;
  phoneNumber: string | null;
  gender: Gender | null;
  createdAt: Date;
}