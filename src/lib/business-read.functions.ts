import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getBusinessCatalogue = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ includeHidden: z.boolean().default(false) }).parse(input))
  .handler(async ({ data }) => {
    const { readBusinessCatalogue } = await import("./business-read.server");
    return readBusinessCatalogue(data.includeHidden);
  });

export const getBusinessDetail = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ id: z.string().min(1).max(100) }).parse(input))
  .handler(async ({ data }) => {
    const { readBusinessCatalogue } = await import("./business-read.server");
    const rows = await readBusinessCatalogue(true);
    return rows.find(row => row.id === data.id) ?? null;
  });