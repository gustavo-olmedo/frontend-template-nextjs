"use client";

import {
  LogIn,
  Users,
  ShieldCheck,
  KeyRound,
  Settings2,
  Check,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicNavbar } from "@/components/app/public-navbar";

type Feature = {
  icon: React.ElementType;
  title: string;
  description: string;
  bullets: string[];
};

const FEATURES: Feature[] = [
  {
    icon: LogIn,
    title: "Authentication",
    description: "Email/password auth flows wired for your app shell.",
    bullets: ["Login", "Register", "Logout"],
  },
  {
    icon: Users,
    title: "Users",
    description: "Full CRUD for user accounts.",
    bullets: ["List & search", "Create", "Edit", "Delete"],
  },
  {
    icon: ShieldCheck,
    title: "Roles & Permissions",
    description:
      "Role-based access control with permission assignment and UI guards.",
    bullets: ["Create roles", "Assign permissions", "Protect pages/components"],
  },
  {
    icon: KeyRound,
    title: "Session & Guards",
    description:
      "JWT-based session handling with guards for protected routes and actions.",
    bullets: ["Client guards", "Server checks", "Logout anywhere"],
  },
  {
    icon: Settings2,
    title: "Admin-ready",
    description: "Starter navigation & patterns for an admin area / dashboard.",
    bullets: ["Users section", "Roles section", "Scales with features"],
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Public Navbar */}
      <PublicNavbar />

      {/* Hero */}
      <header className="mx-auto max-w-6xl px-6 py-16 text-center">
        <div className="mb-4 flex items-center justify-center gap-2">
          <Badge>Next.js (App Router)</Badge>
          <Badge variant="secondary">Tailwind</Badge>
          <Badge variant="secondary">shadcn/ui</Badge>
          <Badge variant="outline">JWT</Badge>
        </div>

        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Auth, Users & RBAC — Ready to Go
        </h1>
        <p className="mt-3 text-muted-foreground">
          This template ships with authentication, user management, and a
          roles/permissions model. Use the quick links below to jump into the
          core flows.
        </p>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24">
        {/* Features */}
        <section
          id="features"
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title}>
                <CardHeader className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5" />
                    <CardTitle>{f.title}</CardTitle>
                  </div>
                  <CardDescription>{f.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <ul className="space-y-2">
                    {f.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-6 py-8 text-center text-sm text-muted-foreground">
          Built with Next.js, Tailwind, and shadcn/ui.
        </div>
      </footer>
    </div>
  );
}
