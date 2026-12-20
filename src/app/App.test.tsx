// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { version } from "../../package.json";
import { App } from "./App";

vi.mock("../data/projectStorage", () => ({
  loadLocalProject: async () => null,
}));

afterEach(cleanup);

it("exposes a workspace landmark, skip link and build version", async () => {
  render(<App />);
  expect(screen.getByRole("main", { name: "Workspace" }).id).toBe("workspace");
  expect(
    screen
      .getByRole("link", { name: "Skip to workspace" })
      .getAttribute("href"),
  ).toBe("#workspace");
  expect(screen.getByText(`v${version}`)).toBeTruthy();
  expect(await screen.findByText("Ready to edit")).toBeTruthy();
});

it("requests the native modal from the About control", async () => {
  const { container } = render(<App />);
  const dialog = container.querySelector("dialog");
  if (!dialog) throw new Error("About dialog is missing");

  // jsdom lacks showModal. Browser tests cover its actual focus and close behavior.
  const showModal = vi.fn();
  Object.defineProperty(dialog, "showModal", { value: showModal });
  await userEvent.click(screen.getByRole("button", { name: "About" }));
  expect(showModal).toHaveBeenCalledOnce();
});
