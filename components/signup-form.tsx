import Form from "next/form";

import { Input } from "./ui/input";
import { Label } from "./ui/label";

export function SignUpForm({
  action,
  children,
  defaultEmail = "",
}: {
  action: NonNullable<
    string | ((formData: FormData) => void | Promise<void>) | undefined
  >;
  children: React.ReactNode;
  defaultEmail?: string;
}) {
  return (
    <Form action={action} className="flex flex-col gap-4 px-4 sm:px-16">
      <div className="flex flex-col gap-2">
        <Label
          htmlFor="firstname"
          className="text-zinc-600 font-normal dark:text-zinc-400"
        >
          Firstname
        </Label>

        <Input
          id="firstname"
          name="firstname"
          className="bg-muted text-md md:text-sm"
          type="text"
          placeholder="firstname"
          autoComplete="firstname"
          required
          autoFocus
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label
          htmlFor="lastname"
          className="text-zinc-600 font-normal dark:text-zinc-400"
        >
          Lastname
        </Label>

        <Input
          id="lastname"
          name="lastname"
          className="bg-muted text-md md:text-sm"
          type="text"
          placeholder="lastname"
          autoComplete="lastname"
          required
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
          defaultValue={defaultEmail}
        />
      </div>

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
          htmlFor="confirmPassword"
          className="text-zinc-600 font-normal dark:text-zinc-400"
        >
          Confirm Password
        </Label>

        <Input
          id="confirmPassword"
          name="confirmPassword"
          className="bg-muted text-md md:text-sm"
          placeholder="confirm password"
          type="password"
          required
        />
      </div>
      {children}
    </Form>
  );
}
