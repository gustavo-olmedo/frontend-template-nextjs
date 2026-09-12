import { Permission } from "@/types/permission";

export interface Role {
  id: string;
  name: string;
  permissions?: Permission[];
}
