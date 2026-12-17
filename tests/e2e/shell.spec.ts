import { expect, test } from "@playwright/test";
import release from "../../package.json" with { type: "json" };
import { productionUrl, stagingUrl } from "./urls";

test("production shell supports keyboard navigation and About", async ({
  page,
  browserName,
}) => {
  await page.goto(productionUrl);
  await expect(page).toHaveTitle("Floor Plan 3D");
  await expect(
    page.getByText(`v${release.version}`, { exact: true }),
  ).toBeVisible();
  const skipLink = page.getByRole("link", { name: "Skip to workspace" });
  const workspace = page.getByRole("main", { name: "Workspace" });
  const about = page.getByRole("button", { name: "About", exact: true });

  // Playwright WebKit can skip links during sequential focus navigation.
  if (browserName === "webkit") {
    await skipLink.focus();
  } else {
    await page.keyboard.press("Tab");
  }
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(workspace).toBeFocused();

  await about.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "About Floor Plan 3D" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(about).toBeFocused();
  await about.click();
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});

test("staging build loads from a subpath without external requests or horizontal overflow", async ({
  page,
}) => {
  const url = new URL(stagingUrl);
  const errors: string[] = [];
  const external: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (new URL(request.url()).origin !== url.origin)
      external.push(request.url());
  });
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto(url.href);
  const workspace = page.getByRole("main", { name: "Workspace" });
  await expect(workspace).toBeVisible();
  expect(
    await workspace.evaluate((element) => getComputedStyle(element).display),
  ).toBe("grid");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});
