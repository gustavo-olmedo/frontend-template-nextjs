// API utilities for role management

export interface Permission {
  uuid: string
  name: string
}

export interface Role {
  uuid: string
  name: string
  permissions?: Permission[]
}

export interface CreateRoleRequest {
  name: string
  permissions: string[] // Array of permission UUIDs
}

export interface UpdateRoleRequest {
  name: string
  permissions: string[] // Array of permission UUIDs
}

// Mock data for roles and permissions
const mockPermissions: Permission[] = [
  { uuid: "perm-1", name: "users.read" },
  { uuid: "perm-2", name: "users.write" },
  { uuid: "perm-3", name: "users.delete" },
  { uuid: "perm-4", name: "roles.read" },
  { uuid: "perm-5", name: "roles.write" },
  { uuid: "perm-6", name: "roles.delete" },
  { uuid: "perm-7", name: "permissions.read" },
  { uuid: "perm-8", name: "dashboard.access" },
  { uuid: "perm-9", name: "reports.view" },
  { uuid: "perm-10", name: "settings.manage" },
]

const mockRoles: Role[] = [
  {
    uuid: "role-1",
    name: "Administrator",
    permissions: [
      mockPermissions[0], // users.read
      mockPermissions[1], // users.write
      mockPermissions[2], // users.delete
      mockPermissions[3], // roles.read
      mockPermissions[4], // roles.write
      mockPermissions[5], // roles.delete
      mockPermissions[6], // permissions.read
      mockPermissions[7], // dashboard.access
      mockPermissions[8], // reports.view
      mockPermissions[9], // settings.manage
    ],
  },
  {
    uuid: "role-2",
    name: "Editor",
    permissions: [
      mockPermissions[0], // users.read
      mockPermissions[1], // users.write
      mockPermissions[3], // roles.read
      mockPermissions[7], // dashboard.access
      mockPermissions[8], // reports.view
    ],
  },
  {
    uuid: "role-3",
    name: "Viewer",
    permissions: [
      mockPermissions[0], // users.read
      mockPermissions[3], // roles.read
      mockPermissions[6], // permissions.read
      mockPermissions[7], // dashboard.access
    ],
  },
]

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms))

const generateUUID = () => `role-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

// Base API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  await delay() // Simulate network delay

  const method = options.method || "GET"

  // Mock API responses based on endpoint and method
  if (endpoint === "/roles" && method === "GET") {
    return mockRoles.map((role) => ({ uuid: role.uuid, name: role.name })) as T
  }

  if (endpoint.startsWith("/roles/") && method === "GET") {
    const uuid = endpoint.split("/")[2]
    const role = mockRoles.find((r) => r.uuid === uuid)
    if (!role) throw new Error("Role not found")
    return role as T
  }

  if (endpoint === "/roles" && method === "POST") {
    const body = JSON.parse(options.body as string) as CreateRoleRequest
    const newRole: Role = {
      uuid: generateUUID(),
      name: body.name,
      permissions: body.permissions
        .map((permUuid) => mockPermissions.find((p) => p.uuid === permUuid)!)
        .filter(Boolean),
    }
    mockRoles.push(newRole)
    return newRole as T
  }

  if (endpoint.startsWith("/roles/") && method === "PUT") {
    const uuid = endpoint.split("/")[2]
    const body = JSON.parse(options.body as string) as UpdateRoleRequest
    const roleIndex = mockRoles.findIndex((r) => r.uuid === uuid)
    if (roleIndex === -1) throw new Error("Role not found")

    mockRoles[roleIndex] = {
      ...mockRoles[roleIndex],
      name: body.name,
      permissions: body.permissions
        .map((permUuid) => mockPermissions.find((p) => p.uuid === permUuid)!)
        .filter(Boolean),
    }
    return mockRoles[roleIndex] as T
  }

  if (endpoint.startsWith("/roles/") && method === "DELETE") {
    const uuid = endpoint.split("/")[2]
    const roleIndex = mockRoles.findIndex((r) => r.uuid === uuid)
    if (roleIndex === -1) throw new Error("Role not found")
    mockRoles.splice(roleIndex, 1)
    return undefined as T
  }

  if (endpoint === "/permissions" && method === "GET") {
    return mockPermissions as T
  }

  throw new Error(`Mock API: Unhandled endpoint ${method} ${endpoint}`)
}

// Role API functions
export const roleApi = {
  // Get all roles
  getRoles: (): Promise<Role[]> => {
    return apiRequest<Role[]>("/roles")
  },

  // Get role by UUID with permissions
  getRole: (uuid: string): Promise<Role> => {
    return apiRequest<Role>(`/roles/${uuid}`)
  },

  // Create new role
  createRole: (data: CreateRoleRequest): Promise<Role> => {
    return apiRequest<Role>("/roles", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  // Update existing role
  updateRole: (uuid: string, data: UpdateRoleRequest): Promise<Role> => {
    return apiRequest<Role>(`/roles/${uuid}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  },

  // Delete role
  deleteRole: (uuid: string): Promise<void> => {
    return apiRequest<void>(`/roles/${uuid}`, {
      method: "DELETE",
    })
  },
}

// Permission API functions
export const permissionApi = {
  // Get all permissions
  getPermissions: (): Promise<Permission[]> => {
    return apiRequest<Permission[]>("/permissions")
  },
}
