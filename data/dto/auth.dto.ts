import { Gender } from "../models/auth.model";

export interface RegisterUserDTO {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  gender?: Gender;
}