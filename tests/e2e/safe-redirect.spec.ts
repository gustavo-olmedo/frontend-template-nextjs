import { expect, test } from "@playwright/test";
import { safeInternalPath } from "@/lib/safe-redirect";

test("allows only internal redirect targets", () => {
  expect(safeInternalPath("/settings/users?page=2")).toBe(
    "/settings/users?page=2"
  );
  expect(safeInternalPath("https://example.com")).toBe("/home");
  expect(safeInternalPath("//example.com")).toBe("/home");
  expect(safeInternalPath(undefined, "/profile")).toBe("/profile");
});
