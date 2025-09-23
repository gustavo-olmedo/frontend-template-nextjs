type TablePageSkeletonProps = {
  /** Number of table rows */
  rows?: number;
  /** Number of columns (including the actions column if present) */
  cols?: number;
  /** Whether the last column is a fixed-width "actions" cell aligned to the end */
  actionsCol?: boolean;
  /** Optional per-column width classes (e.g., ["w-32","w-32","w-64"]) */
  colWidths?: string[];
  /** Show the page header skeleton (title/subtitle + primary button) */
  withHeader?: boolean;
};

export function TablePageSkeleton({
  rows = 8,
  cols = 4,
  actionsCol = true,
  colWidths,
  withHeader = true,
}: TablePageSkeletonProps) {
  // default widths that mimic your example; the 3rd column is wider
  const defaultWidths = ["w-32", "w-32", "w-64"];
  const widths = colWidths && colWidths.length ? colWidths : defaultWidths;

  return (
    <div className="bg-background">
      <div className="container mx-auto px-4 pb-4 flex flex-col">
        {withHeader && (
          <div className="flex items-center justify-between pb-8">
            <div className="space-y-2">
              <div className="h-7 w-56 rounded-md bg-muted animate-pulse" />
              <div className="h-4 w-72 rounded-md bg-muted animate-pulse" />
            </div>
            <div className="h-9 w-32 rounded-md bg-muted animate-pulse" />
          </div>
        )}

        <div className="rounded-xl border">
          {/* table header */}
          <div className="h-10 border-b bg-muted/60 rounded-t-xl" />

          {/* table rows */}
          <div className="divide-y">
            {Array.from({ length: rows }).map((_, r) => (
              <div
                key={r}
                className={`grid items-center px-4 py-4 gap-4 ${
                  // keep your 4-col default layout for the common case
                  cols ? `grid-cols-${Math.min(cols, 6)}` : "grid-cols-4"
                }`}
                // For arbitrary col counts > 6 we fall back to inline grid template:
                style={
                  cols > 6
                    ? {
                        gridTemplateColumns: actionsCol
                          ? `repeat(${cols - 1}, minmax(0, 1fr)) 9rem`
                          : `repeat(${cols}, minmax(0, 1fr))`,
                      }
                    : undefined
                }
              >
                {Array.from({ length: cols }).map((__, c) => {
                  const isLast = c === cols - 1;
                  const isActions = actionsCol && isLast;

                  if (isActions) {
                    return (
                      <div
                        key={c}
                        className="h-8 w-28 justify-self-end bg-muted rounded animate-pulse"
                      />
                    );
                  }

                  // choose width – cycle through provided/default widths
                  const w = widths[c % widths.length] ?? "w-32";

                  return (
                    <div
                      key={c}
                      className={`h-4 ${w} bg-muted rounded animate-pulse ${
                        // keep the third column as non-stretched like your example
                        c === 2 ? "col-span-1" : ""
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
