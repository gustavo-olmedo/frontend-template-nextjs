import { useFormStatus } from "react-dom";
import { Button } from "../button";

export function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full md:w-auto">
      {pending ? "Loading..." : label}
    </Button>
  );
}
