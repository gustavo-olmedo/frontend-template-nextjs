import { Role } from "@/types/role";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
  avatarPublicId?: string;
  role: Role;
}
