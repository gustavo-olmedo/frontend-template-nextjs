export function ErrorBanner({ formError }: { formError: string | undefined }) {
  if (!formError) return null;

  return (
    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      {formError}
    </div>
  );
}
