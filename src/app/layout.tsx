import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://ssmtransport.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title:
    "SSM Transport — M-Sand, P-Sand, Gravel, Bricks & Cement Supply",
  description:
    "Reliable tipper transport and daily bulk pricing for M-Sand, P-Sand, 20mm/40mm Gravel, Red Clay & Fly Ash Bricks, and OPC/PPC 53 Grade Cement with same-day site delivery.",
  keywords: [
    "SSM Transport",
    "M-Sand price",
    "P-Sand price",
    "20mm gravel",
    "40mm gravel",
    "red clay bricks",
    "fly ash bricks",
    "53 grade cement",
    "tipper lorry transport",
    "construction materials supply",
    "building aggregates delivery",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "SSM Transport — M-Sand, P-Sand, Gravel, Bricks & Cement Supply",
    description:
      "Direct quarry-to-site tipper transport and transparent daily rates for M-Sand, P-Sand, Gravel, Bricks, and Cement. Same-day dispatch, verified unit loads.",
    url: "/",
    siteName: "SSM Transport",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/images/hero-transport.jpg",
        width: 1200,
        height: 675,
        alt: "SSM Transport Tipper Lorry",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SSM Transport — Construction Materials & Aggregate Supply",
    description:
      "Daily bulk and retail pricing for M-Sand, P-Sand, Gravel, Bricks, and Cement with same-day tipper lorry delivery.",
    images: ["/images/hero-transport.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#E3D5CA] text-[#2B211B] font-sans">
        {children}
      </body>
    </html>
  );
}
