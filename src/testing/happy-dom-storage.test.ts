// @vitest-environment happy-dom
import { expect, it } from "vitest";

it("reads a key written on localStorage back through window.localStorage", () => {
  localStorage.setItem("botdti", "kept");
  expect(window.localStorage.getItem("botdti")).toBe("kept");
  localStorage.removeItem("botdti");
  expect(window.localStorage.getItem("botdti")).toBeNull();
});
