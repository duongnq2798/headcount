import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Reads the real design tokens from globals.css and checks WCAG 2.2 contrast.
const css = readFileSync(path.join(import.meta.dirname, "..", "src", "app", "globals.css"), "utf8");
const token = (name: string) => {
  const m = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css);
  if (!m) throw new Error(`token --${name} not found`);
  return m[1];
};
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(token(a)), lum(token(b))].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe("colour tokens", () => {
  const surfaces = ["paper", "surface", "surface-2"];
  it.each(surfaces)("ink, muted and stamp text are ≥4.5:1 on %s", (s) => {
    for (const t of ["ink", "muted", "stamp"]) expect(ratio(t, s)).toBeGreaterThanOrEqual(4.5);
  });
  it("body text on paper is ≥7:1", () => expect(ratio("ink", "paper")).toBeGreaterThanOrEqual(7));
  it("text on the stamp colour is ≥4.5:1", () => expect(ratio("on-stamp", "stamp")).toBeGreaterThanOrEqual(4.5));
  it.each(surfaces)("control borders and focus ring are ≥3:1 on %s", (s) => {
    expect(ratio("line-strong", s)).toBeGreaterThanOrEqual(3);
    expect(ratio("focus", s)).toBeGreaterThanOrEqual(3);
  });
  it("paper text on the ink proof line is ≥7:1", () => expect(ratio("paper", "ink")).toBeGreaterThanOrEqual(7));
});
