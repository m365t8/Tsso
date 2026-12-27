import type { Metadata, Viewport } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import "./globals.css";

const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Tsso — 3D Island Life",
  description:
    "Tsso is a cute 3D multiplayer island game: create an account, customize your avatar, pick or build a home, work jobs, buy vehicles and explore a huge island with friends.",
  applicationName: "Tsso",
  openGraph: {
    title: "Tsso — 3D Island Life",
    description:
      "Cute 3D multiplayer island game. Work jobs, buy vehicles, rent an apartment or build your own house.",
    images: ["/images/hero-island.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#1f9d8f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${baloo.variable} ${nunito.variable} h-full bg-background antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans text-foreground">{children}</body>
    </html>
  );
}
