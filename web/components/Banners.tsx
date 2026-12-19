"use client";

import type { Banner } from "@ohlasy/core/banners";
import Image from "next/image";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { backend, shuffled } from "@/src/utils";

type Banners = Banner[] | null;

const AdContext = createContext<Banners>(null);

export function BannerProvider({ children }: { children: ReactNode }) {
  const [banners, setBanners] = useState<Banners>(null);

  useEffect(() => {
    async function load() {
      try {
        const response = await backend.banners.$get();
        if (response.ok) {
          const newBanners = await response.json();
          console.debug(`Loaded ${newBanners.length} ad banners.`);
          setBanners(shuffled(newBanners));
        } else {
          throw new Error(response.statusText);
        }
      } catch (error) {
        console.error("Error loading banner list: ", error);
      }
    }
    load();
  }, []);

  return <AdContext.Provider value={banners}>{children}</AdContext.Provider>;
}

export function BannerSlot({ index = 0 }: { index: number }) {
  const banners = useContext(AdContext);
  const banner = banners?.length ? banners[index % banners.length] : null;

  if (!banner) {
    return <div className="w-full aspect-square bg-gray" aria-hidden="true" />;
  }

  const { image, url, alt } = banner;
  return (
    <a
      href={url}
      className="block relative w-full aspect-square bg-silver cursor-pointer"
    >
      <div className="absolute top-[-1.2em] text-xs text-[#666] uppercase">
        reklama
      </div>
      <Image
        src={image}
        sizes="(min-width: 1024px) 350px, (min-width: 768px) 33vw, 100vw"
        alt={alt ?? "reklama"}
        fill
      />
    </a>
  );
}
