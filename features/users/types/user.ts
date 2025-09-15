import { Role } from "@/features/iam/types/role";

export interface User {
  uuid: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Role;
}
