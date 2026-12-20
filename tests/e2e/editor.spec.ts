import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import release from "../../package.json" with { type: "json" };
import { productionUrl, stagingUrl } from "./urls";

async function ready(page: Page, url = stagingUrl) {
  await page.goto(url);
  await expect(
    page.getByRole("button", { name: "Save locally" }),
  ).toBeEnabled();
}

async function exactWall(page: Page, length: string, angle: string) {
  await page.getByLabel("Length (mm)", { exact: true }).fill(length);
  await page.getByLabel("Angle (°)", { exact: true }).fill(angle);
  await page.getByRole("button", { name: "Add exact wall" }).click();
}

async function rename(page: Page, name: string) {
  await page.getByLabel("Project name", { exact: true }).fill(name);
  await page.getByRole("button", { name: "Rename" }).click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
}

test("draws in metres, edits in decimal feet, and keeps the saved unit preference", async ({
  page,
}) => {
  await ready(page);
  const units = page.getByRole("combobox", { name: "Units", exact: true });
  await units.selectOption("metres");
  await expect(
    page.getByRole("combobox", { name: "Grid spacing" }),
  ).toContainText("0.5 m");
  await page.getByRole("button", { name: "Draw wall", exact: true }).click();
  await page.getByLabel("Length (m)", { exact: true }).fill("3.048");
  await page.getByRole("button", { name: "Add exact wall" }).click();
  await page.getByRole("button", { name: "Finish wall chain" }).click();
  await units.selectOption("feet");
  await page.getByRole("button", { name: "Wall 1 10 ft", exact: true }).click();
  const lengthFeet = page.getByLabel("Length (ft)", { exact: true });
  await expect(lengthFeet).toHaveValue("10");
  await lengthFeet.fill("12.5");
  await page.getByRole("button", { name: "Apply wall changes" }).click();
  await units.selectOption("metric");
  await expect(page.getByLabel("Length (mm)", { exact: true })).toHaveValue(
    "3810",
  );
  await units.selectOption("imperial");
  await expect(page.getByLabel("Length (in)", { exact: true })).toHaveValue(
    "150",
  );
  await units.selectOption("feet");
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(
    page.getByText("Project saved locally.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(units).toHaveValue("feet");
  await expect(
    page.getByRole("button", { name: "Wall 1 12.5 ft", exact: true }),
  ).toBeVisible();
});

test("draws a precise connected plan, modifies it, and restores the saved project", async ({
  page,
}) => {
  await ready(page);
  await rename(page, "Rectangle");
  await page.getByRole("button", { name: "Draw wall", exact: true }).click();
  for (const [length, angle] of [
    ["4000", "0"],
    ["3000", "90"],
    ["4000", "180"],
    ["3000", "-90"],
  ] as const)
    await exactWall(page, length, angle);
  await expect(page.getByRole("button", { name: /Wall 4/ })).toBeVisible();
  await page.getByRole("button", { name: "Finish wall chain" }).click();
  await page.getByRole("button", { name: /Wall 1/ }).click();
  await page.getByLabel("Length (mm)", { exact: true }).fill("4200");
  await page.getByLabel("Thickness (mm)", { exact: true }).fill("180");
  await page.getByRole("button", { name: "Apply wall changes" }).click();
  await expect(
    page.getByRole("button", { name: /Wall 1 4200 mm/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Wall 2 3006.66 mm/ }),
  ).toBeVisible();
  await page.getByRole("region", { name: "Floor plan canvas" }).focus();
  await page.keyboard.press("ControlOrMeta+z");
  await expect(
    page.getByRole("button", { name: /Wall 1 4000 mm/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Redo" }).click();
  await expect(
    page.getByRole("button", { name: /Wall 1 4200 mm/ }),
  ).toBeVisible();
  await page.keyboard.press("ControlOrMeta+s");
  await expect(
    page.getByText("Project saved locally.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Rectangle" })).toBeVisible();
  await page.getByRole("button", { name: /Wall 1 4200 mm/ }).click();
  await expect(page.getByLabel("Thickness (mm)", { exact: true })).toHaveValue(
    "180",
  );
  await page.getByRole("button", { name: "Delete wall" }).click();
  await expect(page.getByText("Ground floor · 3 walls")).toBeVisible();
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Open saved" }).click();
  await expect(page.getByText("Ground floor · 4 walls")).toBeVisible();
});

test("snaps pointer drawing, moves an endpoint, and changes the camera without editing walls", async ({
  page,
}) => {
  await ready(page);
  const canvas = page.getByRole("region", { name: "Floor plan canvas" });
  await page.getByRole("button", { name: "Draw wall", exact: true }).click();
  await canvas.click({ position: { x: 56, y: 54 } });
  await canvas.click({ position: { x: 179, y: 57 } });
  await expect(
    page.getByRole("button", { name: /Wall 1 1000 mm/ }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Finish wall chain" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Select", exact: true }).click();
  await canvas.click({ position: { x: 110, y: 54 } });
  const rect = await canvas.boundingBox();
  if (!rect) throw new Error("Canvas has no bounding box.");
  await page.mouse.move(rect.x + 176, rect.y + 54);
  await page.mouse.down();
  await page.mouse.move(rect.x + 237, rect.y + 55, { steps: 4 });
  await page.mouse.up();
  await expect(
    page.getByRole("button", { name: /Wall 1 1500 mm/ }),
  ).toBeVisible();
  await expect(page.getByLabel("Length (mm)", { exact: true })).toHaveValue(
    "1500",
  );

  const group = canvas.locator(":scope > g");
  const originalCamera = await group.getAttribute("transform");
  await page.getByRole("button", { name: "Pan", exact: true }).click();
  await page.mouse.move(rect.x + 260, rect.y + 160);
  await page.mouse.down();
  await page.mouse.move(rect.x + 300, rect.y + 180, { steps: 3 });
  await page.mouse.up();
  await expect(group).not.toHaveAttribute("transform", originalCamera ?? "");
  const pannedCamera = await group.getAttribute("transform");
  await page.mouse.wheel(0, -150);
  await expect(group).not.toHaveAttribute("transform", pannedCamera ?? "");
  await page.getByRole("button", { name: "Zoom out" }).click();
  await page.getByRole("button", { name: "Fit plan" }).click();
  await page.getByRole("button", { name: "Reset view" }).click();
  await expect(group).toHaveAttribute("transform", originalCamera ?? "");
  await page.getByLabel("Grid", { exact: true }).uncheck();
  await page.getByLabel("Snap", { exact: true }).uncheck();
  await expect(canvas.locator("rect")).toHaveCount(0);
  await page
    .getByRole("combobox", { name: "Units", exact: true })
    .selectOption("imperial");
  await expect(
    page.getByRole("button", { name: /Wall 1 59.06 in/ }),
  ).toBeVisible();
});

test("round-trips a downloaded project and preserves working data on invalid import", async ({
  page,
}) => {
  await ready(page);
  await rename(page, "JSON backup");
  await page.getByRole("button", { name: "Draw wall", exact: true }).click();
  await exactWall(page, "3500", "0");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  const download = await downloading;
  const file = await download.path();
  const data = await readFile(file);
  expect(download.suggestedFilename()).toBe("JSON-backup.json");
  const exported = JSON.parse(data.toString());
  expect(exported).toMatchObject({
    applicationVersion: release.version,
    schemaVersion: 3,
    name: "JSON backup",
  });

  const upload = page.getByLabel("Project JSON file");
  await upload.setInputFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("{"),
  });
  await expect(page.getByRole("alert")).toContainText("valid JSON");
  await expect(
    page.getByRole("button", { name: /Wall 1 3500 mm/ }),
  ).toBeVisible();

  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.getByText("No walls drawn.")).toBeVisible();
  await upload.setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: data,
  });
  await expect(
    page.getByRole("heading", { name: "JSON backup" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Wall 1 3500 mm/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(page.getByText("Project saved locally.")).toBeVisible();

  await page.getByRole("button", { name: "New", exact: true }).click();
  await rename(page, "Replacement");
  page.once("dialog", (dialog) => void dialog.dismiss());
  await page.getByRole("button", { name: "Save locally" }).click();
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Open saved" }).click();
  await expect(
    page.getByRole("heading", { name: "JSON backup" }),
  ).toBeVisible();
});

test("reports concurrent save conflicts without overwriting either tab's work", async ({
  page,
  context,
}) => {
  await ready(page);
  const second = await context.newPage();
  await ready(second);
  await rename(page, "First tab");
  await rename(second, "Second tab");
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(page.getByText("Project saved locally.")).toBeVisible();
  await second.getByRole("button", { name: "Save locally" }).click();
  await expect(second.getByRole("alert")).toContainText(
    "changed in another tab",
  );
  await expect(
    second.getByRole("heading", { name: "Second tab" }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "First tab" })).toBeVisible();
});

test("staging uses its own save slot when hosted on the production origin", async ({
  page,
}) => {
  await page.route(`${productionUrl}staging/**`, async (route) => {
    const original = new URL(route.request().url());
    const source = new URL(stagingUrl);
    source.pathname = original.pathname;
    const response = await route.fetch({ url: source.href });
    await route.fulfill({ response });
  });
  await ready(page, productionUrl);
  await rename(page, "Production plan");
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(page.getByText("Project saved locally.")).toBeVisible();
  const sharedOriginStaging = new URL("staging/", productionUrl).href;
  await ready(page, sharedOriginStaging);
  await expect(
    page.getByRole("heading", { name: "Untitled plan" }),
  ).toBeVisible();
  await rename(page, "Staging plan");
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(page.getByText("Project saved locally.")).toBeVisible();
  await ready(page, productionUrl);
  await expect(
    page.getByRole("heading", { name: "Production plan" }),
  ).toBeVisible();
  await ready(page, sharedOriginStaging);
  await expect(
    page.getByRole("heading", { name: "Staging plan" }),
  ).toBeVisible();
});
