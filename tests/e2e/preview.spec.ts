import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { stagingUrl } from "./urls";

async function wall(page: Page, length: number, angle: number) {
  await page
    .getByRole("spinbutton", { name: "Length (mm)", exact: true })
    .fill(String(length));
  await page
    .getByRole("spinbutton", { name: "Angle (°)", exact: true })
    .fill(String(angle));
  await page.getByRole("button", { name: "Add exact wall" }).click();
}

test("renders an enclosed plan and updates the split preview after edits, undo and reload", async ({
  page,
  browserName,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(stagingUrl);
  const plan = page.getByRole("region", { name: "Floor plan canvas" });
  await plan.focus();
  await page.keyboard.press("Tab");
  const previewButton = page.getByRole("button", {
    name: "3D preview",
    exact: true,
  });
  await expect(previewButton).toBeFocused();
  await expect(previewButton).toHaveAttribute("aria-pressed", "true");
  const fit = page.getByRole("button", { name: "Fit building" });
  const unavailable = page.getByText("3D preview is unavailable.", {
    exact: false,
  });
  await expect(fit.and(page.locator(":enabled")).or(unavailable)).toBeVisible();
  if (browserName !== "chromium" || info.project.name !== "chromium")
    test.skip(
      await unavailable.isVisible(),
      "WebGL 2 is unavailable in this browser environment",
    );
  await expect(fit).toBeEnabled();
  const preview = page.getByRole("region", { name: "3D preview" });
  await expect(
    preview.getByText("Draw walls in 2D to preview the building."),
  ).toBeVisible();

  await page.getByRole("button", { name: "Split view" }).click();
  await page.getByRole("button", { name: "Draw wall", exact: true }).click();
  await wall(page, 4000, 0);
  await wall(page, 3000, 90);
  await wall(page, 4000, 180);
  await wall(page, 3000, -90);
  await page.getByRole("button", { name: "Finish wall chain" }).click();
  await expect(preview.getByText("4 walls · 1 room")).toBeVisible();
  await fit.click();
  await page.getByRole("button", { name: "Top view" }).click();
  const canvas = preview.getByRole("img", { name: "3D floor plan canvas" });
  const roofOff = await canvas.screenshot();
  await preview.getByLabel("Cutaway").selectOption("full");
  await expect
    .poll(async () => (await canvas.screenshot()).equals(roofOff))
    .toBe(false);

  await preview.getByLabel("Cutaway").selectOption("low-walls");
  await page.getByRole("button", { name: "Orbit right" }).click();
  await fit.click();
  const beforeDoor = await canvas.screenshot();
  await page
    .getByRole("button", { name: "Wall 1 4000 mm", exact: true })
    .click();
  await page.getByRole("button", { name: "Add door to wall" }).click();
  await expect(plan.locator("[data-opening]")).toHaveCount(1);
  let withDoor = beforeDoor;
  await expect
    .poll(async () => {
      withDoor = await canvas.screenshot();
      return withDoor.equals(beforeDoor);
    })
    .toBe(false);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(plan.locator("[data-opening]")).toHaveCount(0);
  await expect
    .poll(async () => (await canvas.screenshot()).equals(withDoor))
    .toBe(false);
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await expect(plan.locator("[data-opening]")).toHaveCount(1);
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(
    page.getByText("Project saved locally.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(plan.locator("[data-opening]")).toHaveCount(1);
  await previewButton.click();
  await expect(preview.getByText("4 walls · 1 room")).toBeVisible();
  await expect(fit).toBeEnabled();
  expect(errors).toEqual([]);
});

test("keeps the narrow 2D workspace editable when WebGL 2 is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = new Proxy(native, {
      apply(target, canvas, args) {
        return args[0] === "webgl2"
          ? null
          : Reflect.apply(target, canvas, args);
      },
    });
  });
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto(stagingUrl);
  await page.getByRole("button", { name: "Split view" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "3D preview is unavailable",
  );
  await expect(
    page.getByRole("button", { name: "Fit building" }),
  ).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.getByRole("button", { name: "2D plan", exact: true }).click();
  await page.getByRole("button", { name: "Draw wall", exact: true }).click();
  await wall(page, 2400, 0);
  await expect(
    page.getByRole("button", { name: "Wall 1 2400 mm", exact: true }),
  ).toBeVisible();
});
