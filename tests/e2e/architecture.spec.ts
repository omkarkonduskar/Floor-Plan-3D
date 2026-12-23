import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import release from "../../package.json" with { type: "json" };
import { stagingUrl } from "./urls";

async function open(page: Page) {
  await page.goto(stagingUrl);
  await expect(
    page.getByRole("button", { name: "Save locally" }),
  ).toBeEnabled();
}

test("creates a residential outline with measured room, hosted openings and a live wall dimension", async ({
  page,
}) => {
  await open(page);
  await page.getByRole("button", { name: "Draw wall", exact: true }).click();
  for (const [length, angle] of [
    [4000, 0],
    [3000, 90],
    [4000, 180],
    [3000, -90],
  ]) {
    await page
      .getByRole("spinbutton", { name: "Length (mm)", exact: true })
      .fill(String(length));
    await page
      .getByRole("spinbutton", { name: "Angle (°)", exact: true })
      .fill(String(angle));
    await page.getByRole("button", { name: "Add exact wall" }).click();
  }
  await page.getByRole("button", { name: "Finish wall chain" }).click();
  const rooms = page.getByRole("region", { name: "Rooms 1" });
  await rooms.getByText("Room 1 · 10.97 m²", { exact: true }).click();
  await rooms.getByLabel("Room name", { exact: true }).fill("Kitchen");
  await rooms.getByRole("button", { name: "Apply room changes" }).click();
  await expect(
    rooms.getByText("Kitchen · 10.97 m²", { exact: true }),
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Wall 1 4000 mm", exact: true })
    .click();
  await page.getByRole("button", { name: "Add door to wall" }).click();
  await page
    .getByRole("combobox", { name: "Door type", exact: true })
    .selectOption("french");
  await page.getByRole("button", { name: "Apply opening changes" }).click();
  await expect(
    page.getByRole("button", { name: "Door 1 · french", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("spinbutton", { name: "Opening width (mm)" })
    .fill("5000");
  await page.getByRole("button", { name: "Apply opening changes" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "fit between the wall endpoints",
  );
  await page
    .getByRole("button", { name: "Wall 2 3000 mm", exact: true })
    .click();
  await page.getByRole("button", { name: "Add window to wall" }).click();
  await expect(
    page.getByRole("button", { name: "Window 2 · fixed", exact: true }),
  ).toBeVisible();

  const svg = page.getByRole("region", { name: "Floor plan canvas" });
  await expect(svg.locator("[data-opening]")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Wall 1 4000 mm", exact: true })
    .click();
  await page.getByRole("button", { name: "Dimension selected wall" }).click();
  await expect(svg.locator(".dimension-mark")).toContainText("4000.00 mm");
  await page
    .getByRole("spinbutton", { name: "Length (mm)", exact: true })
    .fill("4200");
  await page.getByRole("button", { name: "Apply wall changes" }).click();
  await expect(svg.locator(".dimension-mark")).toContainText("4200.00 mm");
  await expect(rooms.getByText(/Kitchen ·/)).toBeVisible();
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(
    page.getByText("Project saved locally.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(svg.locator("[data-opening]")).toHaveCount(2);
  await expect(svg.locator(".dimension-mark")).toContainText("4200.00 mm");
});

test("imports, calibrates, locks and restores a reference image", async ({
  page,
}) => {
  await open(page);
  const sample = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 120;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.fillStyle = "#112233";
    ctx.fillRect(20, 30, 80, 3);
    return canvas.toDataURL("image/png").split(",")[1] ?? "";
  });
  await page.getByLabel("Reference image file").setInputFiles({
    name: "trace.png",
    mimeType: "image/png",
    buffer: Buffer.from(sample, "base64"),
  });
  await expect(
    page.getByText("Reference image imported.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("spinbutton", { name: "Image width (mm)" }),
  ).toHaveValue("6000");
  await page
    .getByRole("button", { name: "Calibrate image", exact: true })
    .click();
  const canvas = page.getByRole("region", { name: "Floor plan canvas" });
  await canvas.click({ position: { x: 120, y: 115 } });
  await canvas.click({ position: { x: 240, y: 115 } });
  await page
    .getByRole("spinbutton", { name: "Known distance (mm)" })
    .fill("2000");
  await page.getByRole("button", { name: "Apply calibration" }).click();
  await expect(
    page.getByRole("spinbutton", { name: "Image width (mm)" }),
  ).toHaveValue("12000");
  await page.getByRole("button", { name: "Lock image", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Calibrate image", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(
    page.getByText("Project saved locally.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(canvas.locator("image[data-reference]")).toHaveCount(1);
  await page.getByRole("button", { name: "trace.png", exact: true }).click();
  await expect(
    page.getByRole("spinbutton", { name: "Image width (mm)" }),
  ).toHaveValue("12000");
  await expect(
    page.getByRole("button", { name: "Unlock image" }),
  ).toBeVisible();
});

test("opens a Phase 1 IndexedDB save and preserves it byte for byte after a schema 3 save", async ({
  page,
}) => {
  await open(page);
  const legacy = await page.evaluate(async () => {
    const date = "2026-12-16T00:00:00.000Z";
    const raw = JSON.stringify({
      schemaVersion: 1,
      applicationVersion: "0.1.0",
      id: crypto.randomUUID(),
      name: "Legacy plan",
      createdAt: date,
      updatedAt: date,
      displayUnits: "feet",
      coordinates: {
        lengthUnit: "mm",
        planXAxis: "right",
        planYAxis: "down",
        worldUpAxis: "y",
        worldUnit: "m",
      },
      buildingSettings: { defaultWallThicknessMm: 150 },
      floors: [
        {
          id: crypto.randomUUID(),
          name: "Ground floor",
          elevationMm: 0,
          defaultWallHeightMm: 2700,
          slabThicknessMm: 200,
          nodes: [],
          walls: [],
        },
      ],
    });
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open("floor-plan-3d-staging", 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("projects", "readwrite");
        tx.objectStore("projects").put(raw, "current");
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onabort = () => {
          db.close();
          reject(tx.error);
        };
      };
    });
    return raw;
  });
  await page.reload();
  await expect(
    page.getByText("Opened a copy of your Phase 1 save.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Units", exact: true }),
  ).toHaveValue("feet");
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(
    page.getByText("Project saved locally.", { exact: true }),
  ).toBeVisible();
  const copies = await page.evaluate(
    () =>
      new Promise<string[]>((resolve, reject) => {
        const request = indexedDB.open("floor-plan-3d-staging", 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction("projects", "readonly");
          const store = tx.objectStore("projects");
          const before = store.get("current");
          const after = store.get("current-v3");
          tx.oncomplete = () => {
            db.close();
            resolve([before.result, after.result]);
          };
          tx.onabort = () => {
            db.close();
            reject(tx.error);
          };
        };
      }),
  );
  expect(copies[0]).toBe(legacy);
  expect(JSON.parse(copies[1] ?? "")).toMatchObject({
    name: "Legacy plan",
    schemaVersion: 3,
    applicationVersion: release.version,
  });
});
