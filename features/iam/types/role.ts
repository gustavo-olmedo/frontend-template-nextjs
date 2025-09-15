import { Permission } from "@/features/iam/types/permission";

export interface Role {
  uuid: string;
  name: string;
  permissions?: Permission[];
}
