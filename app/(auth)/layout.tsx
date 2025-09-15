import { PublicNavbar } from "@/components/app/public-navbar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-background">
      <PublicNavbar />
      <main className="flex items-center justify-center px-4 py-10">
        {children}
      </main>
    </div>
  );
}
