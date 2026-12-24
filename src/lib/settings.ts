import { cache } from "react";
import { defaultSettings, type Settings } from "@/config/site";
import { db } from "./db";

/** Defaults from src/config/site.ts, replaced by anything saved in the admin panel */
export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await db.setting.findMany();
  const out: Settings = { ...defaultSettings };
  for (const r of rows) if (r.key in out) out[r.key as keyof Settings] = r.value;
  return out;
});
