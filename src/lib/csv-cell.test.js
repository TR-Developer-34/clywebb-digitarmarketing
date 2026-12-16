import { expect, test } from "bun:test";
import { csvCell } from "./csv-cell";

test("spreadsheet formula prefixes are exported as text", () => {
  for (const prefix of ["=", "+", "-", "@", " =", "\t=", "\r@", "\n+"]) {
    const output = csvCell(`${prefix}HYPERLINK("https://example.invalid")`);
    expect(output.startsWith('"\'')).toBe(true);
  }
});
test("commas, quotes and line endings remain valid CSV", () => {
  expect(csvCell('Kafe, "İstanbul"')).toBe('"Kafe, ""İstanbul"""');
  expect(csvCell("Bir\rİki")).toBe('"Bir\rİki"');
  expect(csvCell("Kadıköy")).toBe("Kadıköy");
  expect(csvCell(42)).toBe("42");
  expect(csvCell(null)).toBe("");
});