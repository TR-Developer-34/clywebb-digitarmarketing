import { expect, test } from "bun:test";
import { catalogueBusinesses } from "./business-catalogue.server";
import { projectCatalogue } from "./business-visibility";

const rows = catalogueBusinesses().slice(0, 3);
const flags = [{ business_id: "b-001", hidden: true, deleted: false }, { business_id: "b-002", hidden: false, deleted: true }];
test("anonymous and regular users never receive hidden or deleted catalogue records", () => {
  expect(projectCatalogue(rows, flags, [], false, false).map(b => b.id)).toEqual(["b-003"]);
  expect(projectCatalogue(rows, flags, [], false, true).map(b => b.id)).toEqual(["b-003"]);
});
test("staff retain moderation detail access but public lists exclude hidden records", () => {
  expect(projectCatalogue(rows, flags, [], true, true).map(b => b.id)).toEqual(["b-001", "b-002", "b-003"]);
  expect(projectCatalogue(rows, flags, [], true, false).map(b => b.id)).toEqual(["b-003"]);
});
test("edits are merged only after visibility checks", () => {
  const edits = [{ ...flags[0], name: "Private edit", city: null, industry: null, email: null, phone: null }];
  expect(JSON.stringify(projectCatalogue(rows, flags, edits, false, true))).not.toContain("Private edit");
  expect(projectCatalogue(rows, flags, edits, true, true)[0].name).toBe("Private edit");
});