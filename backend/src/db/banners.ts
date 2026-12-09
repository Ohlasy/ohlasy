/** biome-ignore-all lint/complexity/useLiteralKeys: Just let me be */

import type { Banner } from "@ohlasy/core/banners";
import z from "zod";
import { fetchAllRecords } from "../services/airtable.ts";

type BannerFields = z.infer<typeof bannerFields>;
const bannerFields = z.object({
  Název: z.string(),
  Obrázek: z.url(),
  Odkaz: z.url(),
  "Náhradní text": z.string(),
});

const decodeBanner = (fields: BannerFields): Banner => ({
  name: fields["Název"],
  image: fields["Obrázek"],
  url: fields["Odkaz"],
  alt: fields["Náhradní text"],
});

export const getAllBanners = () =>
  fetchAllRecords({
    appId: "appcP5M7jTIUMZaRc",
    tableId: "tblxgfyRlovII0SC2",
    view: "Zveřejněné",
    decoder: (row: unknown) => decodeBanner(bannerFields.parse(row)),
  });
