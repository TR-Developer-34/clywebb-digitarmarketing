import { expect, test } from "bun:test";

import { translate } from "./messages";

test("the same label follows the chosen language", () => {
  expect(translate("today", "tr")).toBe("Bugün");
  expect(translate("today", "en")).toBe("Today");
});
