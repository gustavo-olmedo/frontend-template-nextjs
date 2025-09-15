import { Permission } from "@/types/permission";

export interface Role {
  uuid: string;
  name: string;
  permissions?: Permission[];
}
