import type { MetadataRoute } from "next";

const BASE = "https://www.designimp.com";

// Every public page, so Google can find them all. Add new pages here.
const PAGES = [
  "",
  "/financial-advisers",
  "/prices",
  "/about",
  "/get-started",
  "/lead-generation",
  "/work/ayuri-beauty",
  "/work/wellsway",
  "/work/mtdbadger",
  "/work/agent-parrot",
  "/demo",
  "/play",
  "/labs",
  "/labs/agent-report-card",
  "/labs/cheap-first",
  "/labs/dead-link-seance",
  "/labs/invoice-guard",
  "/privacy",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : path === "/financial-advisers" ? 0.9 : 0.6,
  }));
}
