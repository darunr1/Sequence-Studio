import { expect, test } from "@playwright/test";
test("public product and pricing journey", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goto("/pricing");
  await expect(page).toHaveURL(/pricing/);
  await expect(page.getByText(/Starter/i).first()).toBeVisible();
});
test("workspace routes require authentication", async ({ page }) => {
  await page.goto("/w/riverbend-coffee/dashboard");
  await expect(page).toHaveURL(/sign-in/);
  await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();
});
test("privacy and terms are reachable", async ({ page }) => {
  for (const path of ["/privacy", "/terms"]) {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
  }
});
test("seeded user can traverse the complete product workspace", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name === "mobile",
    "Authenticated journey is covered once; public pages cover mobile rendering.",
  );
  // Auth.js may redirect to localhost while Playwright uses 127.0.0.1.
  // Isolate that navigation and use the shared cookies on the original test origin.
  const login = await page.context().newPage();
  await login.goto("/sign-in");
  const [loginResponse] = await Promise.all([
    login.waitForResponse((r) => r.url().includes("/api/auth/callback/dev-login")),
    login.getByRole("button", { name: /seeded demo user/i }).click(),
  ]);
  expect(loginResponse.ok()).toBeTruthy();
  await login.close();
  await page.goto("/app");
  await expect(page).toHaveURL(/\/w\/riverbend-coffee\/dashboard/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  const checklist = page.getByRole("region", { name: "Video checklist" });
  await expect(checklist.getByRole("listitem")).toHaveCount(5);
  await expect(checklist.locator('[aria-current="step"] a')).toHaveText("Download");
  await expect(checklist.getByRole("link", { name: "Download" })).toHaveAttribute(
    "href",
    /^\/w\/riverbend-coffee\/studio\?contentId=.+/,
  );
  for (const [path, heading] of [
    ["brand", "Riverbend Coffee Roasters"],
    ["ideas", "Idea board"],

    ["approvals", "Approval queue"],
    ["analytics", "Analytics"],
  ] as const) {
    await page.goto(`/w/riverbend-coffee/${path}`);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }
});
