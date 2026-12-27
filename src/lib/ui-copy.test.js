import { describe, expect, it } from "bun:test";
import { translateUiText } from "./ui-copy";

describe("interface copy", () => {
  it("shows Turkish source labels in English when English is selected", () => {
    expect(translateUiText("Paket sorunu", "en")).toBe("Plan issue");
    expect(translateUiText("Paket sorunu", "tr")).toBe("Paket sorunu");
  });
  it("shows English source labels in Turkish when Turkish is selected", () => {
    expect(translateUiText("Close", "tr")).toBe("Kapat");
    expect(translateUiText("Close", "en")).toBe("Close");
  });
  it("leaves names and other account data untouched", () => {
    expect(translateUiText("Kapadokya Tours", "en")).toBe("Kapadokya Tours");
  });
});

it('error screen copy renders without the language provider', async () => {
  const { createElement } = await import('react');
  const { renderToString } = await import('react-dom/server');
  const { useBoundaryCopy, useUiCopy } = await import('./ui-copy.ts');
  const Safe = () => useBoundaryCopy()('Bu sayfa yüklenemedi');
  const Unsafe = () => useUiCopy()('Bu sayfa yüklenemedi');
  expect(renderToString(createElement(Safe))).toBe('Bu sayfa yüklenemedi');
  expect(() => renderToString(createElement(Unsafe))).toThrow('I18nProvider');
});
