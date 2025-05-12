import { Permission } from "./permission";

export interface Role {
  uuid: string;
  name: string;
  permissions?: Permission[];
}
