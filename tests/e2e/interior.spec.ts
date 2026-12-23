import { expect, test } from "@playwright/test";
import { stagingUrl } from "./urls";

test("furnishes a room with a dragged and a clicked piece, customizes finishes and restores the plan", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(stagingUrl);
  await expect(
    page.getByRole("button", { name: "Save locally" }),
  ).toBeEnabled();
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
  await page.getByRole("button", { name: "Fit plan" }).click();
  const library = page.getByRole("region", { name: "Furniture library" });
  const placed = page.getByRole("region", { name: "Placed furniture" });
  const view = page.getByRole("region", { name: "Floor plan canvas" });
  await library.getByLabel("Furniture category").selectOption("Living room");
  await library.getByLabel("Search furniture").fill("sofa");
  await library
    .getByRole("button", { name: "Favourite Sofa", exact: true })
    .click();
  await library.getByLabel("Furniture category").selectOption("Favourites");
  const sofa = library.getByRole("button", { name: "Sofa", exact: true });
  await sofa.hover();
  const target = await view.boundingBox();
  if (!target) throw Error("Plan canvas is unavailable");
  await page.mouse.down();
  await page.mouse.move(target.x + 325, target.y + 230, { steps: 12 });
  await page.mouse.move(target.x + 310, target.y + 240, { steps: 4 });
  await page.mouse.up();
  await expect(view.locator("[data-furniture]")).toHaveCount(1);
  await placed.getByLabel("Position X (mm)").fill("2000");
  await placed.getByLabel("Position Y (mm)").fill("1500");
  await placed.getByLabel("Furniture rotation (°)").fill("90");
  await placed.getByLabel("Material", { exact: true }).selectOption("Fabric");
  await placed.getByRole("button", { name: "Apply furniture changes" }).click();
  await expect(view.locator("[data-furniture]")).toHaveAttribute(
    "transform",
    "translate(2000 1500) rotate(90)",
  );
  await library
    .getByLabel("Furniture category")
    .selectOption("Decor and lighting");
  await library.getByLabel("Search furniture").fill("floor lamp");
  await library
    .getByRole("button", { name: "Floor lamp", exact: true })
    .click();
  await view.click({ position: { x: 480, y: 215 } });
  await expect(view.locator("[data-furniture]")).toHaveCount(2);
  const materials = page.getByRole("region", {
    name: "Materials and lighting",
  });
  await materials.getByLabel("Material", { exact: true }).selectOption("Brick");
  await materials.getByLabel("Texture repetition").fill("3");
  await materials
    .getByRole("button", { name: "Apply surface material" })
    .click();
  await materials.getByLabel("Lighting preset").selectOption("warm");
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(
    page.getByText("Project saved locally.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(view.locator("[data-furniture]")).toHaveCount(2);
  await expect(materials.getByLabel("Material", { exact: true })).toHaveValue(
    "Brick",
  );
  await expect(materials.getByLabel("Texture repetition")).toHaveValue("3");
  await expect(materials.getByLabel("Lighting preset")).toHaveValue("warm");
  await placed.getByRole("button", { name: "Sofa 1", exact: true }).click();
  await expect(placed.getByLabel("Furniture rotation (°)")).toHaveValue("90");
});

test("places and edits a real furniture mesh from the 3D workspace", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(stagingUrl);
  await expect(
    page.getByRole("button", { name: "Save locally" }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "3D preview", exact: true }).click();
  const fit = page.getByRole("button", { name: "Fit building" });
  const fallback = page.getByText("3D preview is unavailable.", {
    exact: false,
  });
  await expect(fit.and(page.locator(":enabled")).or(fallback)).toBeVisible();
  if (info.project.name !== "chromium")
    test.skip(await fallback.isVisible(), "WebGL 2 unavailable");
  await expect(fit).toBeEnabled();
  const view = page.getByRole("img", { name: "3D floor plan canvas" });
  const blank = await view.screenshot();
  const library = page.getByRole("region", { name: "Furniture library" });
  await library.getByLabel("Search furniture").fill("sofa");
  await library.getByRole("button", { name: "Sofa", exact: true }).click();
  await view.click();
  const placed = page.getByRole("region", { name: "Placed furniture" });
  await expect(
    placed.getByRole("button", { name: "Sofa 1", exact: true }),
  ).toBeVisible();
  await fit.click();
  await page.getByRole("button", { name: "Top view" }).click();
  await expect
    .poll(async () => (await view.screenshot()).equals(blank))
    .toBe(false);
  await page.getByRole("button", { name: "2D plan", exact: true }).click();
  const plan = page.getByRole("region", { name: "Floor plan canvas" });
  await plan.focus();
  await page.keyboard.press("Escape");
  await expect(
    placed.getByRole("button", { name: "Sofa 1", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "3D preview", exact: true }).click();
  await page.getByRole("button", { name: "Top view" }).click();
  await view.click();
  await expect(
    placed.getByRole("button", { name: "Sofa 1", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await placed.getByLabel("Furniture rotation (°)").fill("35");
  await placed.getByRole("button", { name: "Apply furniture changes" }).click();
  await page.getByRole("button", { name: "2D plan", exact: true }).click();
  await expect(plan.locator("[data-furniture]")).toHaveAttribute(
    "transform",
    /rotate\(35\)/,
  );
});

test("opens a schema 2 save as a copy and retains its original record", async ({
  page,
}) => {
  await page.goto(stagingUrl);
  await expect(
    page.getByRole("button", { name: "Save locally" }),
  ).toBeEnabled();
  const old = await page.evaluate(async () => {
    const date = "2026-12-20T00:00:00.000Z";
    const text = JSON.stringify({
      id: crypto.randomUUID(),
      name: "Schema 2 checkpoint",
      schemaVersion: 2,
      applicationVersion: "0.3.0",
      createdAt: date,
      updatedAt: date,
      displayUnits: "metres",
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
          openings: [],
          roomStyles: [],
          annotations: [],
          references: [],
        },
      ],
    });
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open("floor-plan-3d-staging", 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result,
          tx = db.transaction("projects", "readwrite");
        tx.objectStore("projects").put(text, "current-v2");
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
    return text;
  });
  await page.reload();
  await expect(
    page.getByText("Opened a copy of your schema 2 save.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Schema 2 checkpoint" }),
  ).toBeVisible();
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
          const db = request.result,
            tx = db.transaction("projects", "readonly"),
            store = tx.objectStore("projects");
          const legacy = store.get("current-v2"),
            current = store.get("current-v3");
          tx.oncomplete = () => {
            db.close();
            resolve([legacy.result, current.result]);
          };
          tx.onabort = () => {
            db.close();
            reject(tx.error);
          };
        };
      }),
  );
  expect(copies[0]).toBe(old);
  expect(JSON.parse(copies[1]!)).toMatchObject({
    name: "Schema 2 checkpoint",
    schemaVersion: 3,
    displayUnits: "metres",
  });
});
