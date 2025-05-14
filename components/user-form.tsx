import Form from "next/form";

import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Role } from "@/types/role";
import { User } from "@/types/user";

export function UserForm({
  action,
  children,
  roles,
  user,
  isCreate = true,
}: {
  action: NonNullable<
    string | ((formData: FormData) => void | Promise<void>) | undefined
  >;
  children: React.ReactNode;
  isCreate?: boolean;
  defaultEmail?: string;
  roles?: Role[];
  user?: User;
}) {
  return (
    <Form action={action} className="flex flex-col gap-4 px-4 sm:px-16">
      <div className="flex flex-col gap-2">
        <Label
          htmlFor="firstName"
          className="text-zinc-600 font-normal dark:text-zinc-400"
        >
          Firstname
        </Label>

        <Input
          id="firstName"
          name="firstName"
          className="bg-muted text-md md:text-sm"
          type="text"
          placeholder="firstname"
          autoComplete="firstName"
          required
          autoFocus
          defaultValue={user?.firstName}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label
          htmlFor="lastName"
          className="text-zinc-600 font-normal dark:text-zinc-400"
        >
          Lastname
        </Label>

        <Input
          id="lastName"
          name="lastName"
          className="bg-muted text-md md:text-sm"
          type="text"
          placeholder="lastname"
          autoComplete="lastName"
          required
          defaultValue={user?.lastName}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label
          htmlFor="email"
          className="text-zinc-600 font-normal dark:text-zinc-400"
        >
          Email Address
        </Label>

        <Input
          id="email"
          name="email"
          className="bg-muted text-md md:text-sm"
          type="email"
          placeholder="user@mail.com"
          autoComplete="email"
          required
          defaultValue={user?.email}
        />
      </div>
      {isCreate && (
        <>
          <div className="flex flex-col gap-2">
            <Label
              htmlFor="password"
              className="text-zinc-600 font-normal dark:text-zinc-400"
            >
              Password
            </Label>

            <Input
              id="password"
              name="password"
              className="bg-muted text-md md:text-sm"
              placeholder="password"
              type="password"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label
              htmlFor="passwordConfirm"
              className="text-zinc-600 font-normal dark:text-zinc-400"
            >
              Confirm Password
            </Label>

            <Input
              id="passwordConfirm"
              name="passwordConfirm"
              className="bg-muted text-md md:text-sm"
              placeholder="confirm password"
              type="password"
              required
            />
          </div>
        </>
      )}

      {(isCreate || user?.role?.uuid) && (
        <div className="flex flex-col gap-2">
          <Label
            htmlFor="roleUUID"
            className="text-zinc-600 font-normal dark:text-zinc-400"
          >
            Role
          </Label>
          <Select name="roleUUID" defaultValue={user?.role.uuid}>
            <SelectTrigger
              id="roleUUID"
              aria-label="Role"
              className="capitalize"
            >
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              {roles?.map((role) => (
                <SelectItem
                  value={role.uuid}
                  className="capitalize"
                  key={role.uuid}
                >
                  {role.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      {children}
    </Form>
  );
}
