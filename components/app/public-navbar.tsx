import Link from "next/link";
import { Code2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PublicNavbar() {
  return (
    <div className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <Code2 className="h-5 w-5" />
          <span className="font-medium">Frontend Template</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost">
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Register</Link>
          </Button>
        </div>
      </nav>
    </div>
  );
}
