import { expect, test, type Page } from "@playwright/test";

const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;
const regularEmail = process.env.E2E_REGULAR_EMAIL;
const regularPassword = process.env.E2E_REGULAR_PASSWORD;

async function login(page: Page, userEmail: string, userPassword: string) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(userEmail);
  await page.getByLabel("Password", { exact: true }).fill(userPassword);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/home(?:\?.*)?$/);
}

function unsignedJwt(exp: number) {
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "none", typ: "JWT" })}.${encode({ exp })}.x`;
}

test("redirects anonymous users to login and preserves the internal path", async ({
  page,
}) => {
  await page.goto("/settings/users?page=2");

  await expect(page).toHaveURL(
    /\/login\?redirect=%2Fsettings%2Fusers%3Fpage%3D2$/
  );
});

test("handles malformed authentication cookies without a middleware error", async ({
  context,
  page,
}) => {
  await context.addCookies([
    {
      name: "access_token",
      value: "not-a-jwt",
      domain: "localhost",
      path: "/",
    },
  ]);

  await page.goto("/home");
  await expect(page).toHaveURL(/\/login\?redirect=%2Fhome$/);
});

test("a failed refresh returns to login instead of looping", async ({
  context,
  page,
}) => {
  const now = Math.floor(Date.now() / 1000);
  await context.addCookies([
    {
      name: "access_token",
      value: unsignedJwt(now - 60),
      domain: "localhost",
      path: "/",
    },
    {
      name: "refresh_token",
      value: unsignedJwt(now + 60),
      domain: "localhost",
      path: "/",
    },
  ]);

  await page.goto("/home");
  await expect(page).toHaveURL(/\/login$/);
});

test("rejects an external post-login redirect", async ({ page }) => {
  test.skip(!email || !password, "Set E2E_EMAIL and E2E_PASSWORD");

  await page.goto("/login?redirect=https://example.com");
  await page.getByLabel("Email address").fill(email!);
  await page.getByLabel("Password", { exact: true }).fill(password!);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();

  await expect(page).toHaveURL("http://localhost:3100/home");
});

test("keeps administration read-only for a regular user", async ({ page }) => {
  test.skip(
    !regularEmail || !regularPassword,
    "Set E2E_REGULAR_EMAIL and E2E_REGULAR_PASSWORD"
  );

  await login(page, regularEmail!, regularPassword!);
  await expect(page.getByRole("link", { name: "Devices" })).toHaveCount(0);
  await page.getByRole("link", { name: "Users" }).click();
  await expect(page.getByRole("link", { name: "Create User" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Edit" })).toHaveCount(0);

  await page.goto("/settings/users/create");
  await expect(page).toHaveURL(/\/home\?error=forbidden$/);

  await page.goto("/settings/devices");
  await expect(page).toHaveURL(/\/home\?error=forbidden$/);
});
