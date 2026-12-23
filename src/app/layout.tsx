import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anek-devanagari/standard.css";
import "./globals.css";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = "Pragati: check a project report before the committee does";
const description = "Drop in a Detailed Project Report. Pragati shows which sections are missing or thin, with page numbers, and whether the timeline looks realistic. The file never leaves your device.";

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title,
  description,
  applicationName: "Pragati",
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", url: "/", siteName: "Pragati" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#d5e6cd" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
