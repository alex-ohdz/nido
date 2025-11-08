import type { Metadata } from "next";

export const siteConfig = {
  name: "Nido",
  description: "Personal finance and project management app",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  locale: "es",
} as const;

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
};
