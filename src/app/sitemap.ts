import type { MetadataRoute } from "next";
import { LIVE_LABS } from "@/content/labs-registry";

const SITE_URL = "https://aienglab.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-01-01T00:00:00.000Z");

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...LIVE_LABS.map((lab) => ({
      url: `${SITE_URL}/labs/${lab.slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];
}
