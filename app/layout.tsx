import type { Metadata } from "next";
import { Delicious_Handrawn, Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { SITE_URL } from "@/lib/data";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});
const handrawn = Delicious_Handrawn({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-handrawn",
  display: "swap",
});

export const metadata: Metadata = {
  // TODO(domain): update SITE_URL in lib/data.ts once the domain is final.
  metadataBase: new URL(SITE_URL),
  title: "Maaz Naeem",
  description:
    "Maaz builds things for clients, and things he just wanted to exist. AI systems & full-stack engineer working with Next.js, TypeScript and AI workflows — with a bad habit of paying too much attention to detail.",
  openGraph: {
    title: "Maaz Naeem · Full-Stack Product Engineer",
    description:
      "Maaz Naeem builds things for clients, and things he just wanted to exist. AI systems & full-stack engineer working with Next.js, TypeScript and AI workflows — with a bad habit of paying too much attention to detail.",
    url: SITE_URL,
    siteName: "Maaz Naeem",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Maaz Naeem · Full-Stack Product Engineer",
    description:
      "Maaz Naeem builds things for clients, and things he just wanted to exist. AI systems & full-stack engineer working with Next.js, TypeScript and AI workflows — with a bad habit of paying too much attention to detail.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${instrument.variable} ${handrawn.variable}`}>
      <body>{children}</body>
    </html>
  );
}
