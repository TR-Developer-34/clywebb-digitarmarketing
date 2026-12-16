import type { Business } from "./mock-data";

export type Visibility = { business_id: string; hidden: boolean; deleted: boolean };
export type CatalogueOverride = Visibility & {
  name: string | null; industry: string | null; city: string | null;
  phone: string | null; email: string | null;
};

export function projectCatalogue(
  rows: Business[], visibility: Visibility[], overrides: CatalogueOverride[],
  staff: boolean, includeHidden: boolean,
): Business[] {
  const flags = new Map(visibility.map(row => [row.business_id, row]));
  const edits = new Map(overrides.map(row => [row.business_id, row]));
  return rows.flatMap(row => {
    const flag = flags.get(row.id);
    if ((flag?.hidden || flag?.deleted) && !(staff && includeHidden)) return [];
    const edit = edits.get(row.id);
    return [{ ...row, ...(edit ? {
      name: edit.name ?? row.name, industry: edit.industry ?? row.industry,
      city: edit.city ?? row.city, phone: edit.phone ?? row.phone, email: edit.email ?? row.email,
    } : {}) }];
  });
}