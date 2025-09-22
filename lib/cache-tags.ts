export const TAGS = {
  auth: {
    currentUser: "current-user",
  },
  iam: {
    roles: "roles",
    permissions: "permissions",
  },
  users: {
    list: "users",
    detail: (id: string) => `user:${id}`,
  },
} as const;
