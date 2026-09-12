export function safeInternalPath(
  value: string | null | undefined,
  fallback = "/home"
) {
  return value?.startsWith("/") && !value.startsWith("//") ? value : fallback;
}
