import { Role } from "@/types/role";

export interface User {
  uuid: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  avatarUrl?: string;
  avatarPublicId?: string;
  role: Role;
}
