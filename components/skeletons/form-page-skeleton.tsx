export function FormPageSkeleton() {
  return (
    <div className="container mx-auto w-full max-w-2xl p-4 md:p-8">
      <div className="rounded-2xl border shadow-sm p-6 mb-6">
        <div className="space-y-2 mb-4">
          <div className="h-6 w-40 bg-muted rounded animate-pulse" />
          <div className="h-4 w-72 bg-muted rounded animate-pulse" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div className="h-10 w-full bg-muted rounded animate-pulse" />
          <div className="h-10 w-full bg-muted rounded animate-pulse" />
          <div className="md:col-span-2 h-10 w-full bg-muted rounded animate-pulse" />
        </div>
      </div>

      <div className="rounded-2xl border shadow-sm p-6 mb-6">
        <div className="space-y-2 mb-4">
          <div className="h-6 w-24 bg-muted rounded animate-pulse" />
          <div className="h-4 w-72 bg-muted rounded animate-pulse" />
        </div>

        <div className="space-y-4">
          <div className="h-10 w-full bg-muted rounded animate-pulse" />
          <div className="hidden md:block h-px w-full bg-muted/70 rounded" />
        </div>
      </div>

      <div className="flex items-center justify-end gap-4">
        <div className="h-9 w-24 bg-muted rounded animate-pulse" />
        <div className="h-9 w-36 bg-muted rounded animate-pulse" />
      </div>
    </div>
  );
}
