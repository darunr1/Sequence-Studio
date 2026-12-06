import { expect, test } from "@playwright/test";

test("preview, retry and save a brand image through the workspace API", async ({ page }) => {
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
  await page.goto("/w/riverbend-coffee/brand");
  const panel = page.getByRole("region", { name: /Brand images for/ }).first();
  const picker = panel.getByLabel(/Upload an image for/);
  const save = panel.getByRole("button", { name: "Save image" });
  await picker.setInputFiles({ name: "empty.png", mimeType: "image/png", buffer: Buffer.alloc(0) });
  await expect(panel.getByRole("alert")).toContainText("nonempty");
  await expect(save).toBeDisabled();
  await picker.setInputFiles({
    name: "coffee.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGOUi1rAwMDAxMDAwMDAAAAMyAEcmM2rsQAAAABJRU5ErkJggg==",
      "base64",
    ),
  });
  await expect
    .poll(() => panel.getByRole("img").evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  const endpoint = "/api/v1/workspaces/riverbend-coffee/assets";
  await page.route(
    endpoint,
    (route) => route.fulfill({ status: 429, json: { error: { message: "Please retry later." } } }),
    { times: 1 },
  );
  await save.click();
  await expect(panel.getByRole("alert")).toHaveText("Please retry later.");
  const [response] = await Promise.all([page.waitForResponse(endpoint), save.click()]);
  expect(response.status()).toBe(201);
  expect((await response.json()).data.id).toBeTruthy();
  await expect(panel.getByRole("status")).toContainText("Image saved");
  await expect(save).toBeDisabled();
});
