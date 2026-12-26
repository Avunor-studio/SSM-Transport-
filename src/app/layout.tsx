import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Instrument_Sans } from "next/font/google";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { siteUrl } from "@/lib/siteUrl";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title:
    "SSM Transport — Construction Material Suppliers in Erode | Tipper Transport, M-Sand, Bricks & Cement",
  description:
    "SSM Transport (est. 2000) at NGGO Nagar, Maruthi Nagar, Moolapalayam, Erode 638002 — construction material suppliers & tipper transport in and around Erode, Tirupur, and Namakkal for M-Sand, P-Sand, Gravel, Bricks, and Cement.",
  keywords: [
    "construction material suppliers in Erode",
    "construction material suppliers near Erode",
    "building material suppliers Erode",
    "SSM Transport",
    "SSM Transport Erode",
    "SSM lorry and M.sand supplies",
    "Moolapalayam Erode building materials",
    "NGGO Nagar Moolapalayam Erode 638002",
    "M-Sand Tirupur Namakkal Erode",
    "P-Sand price Erode Tirupur Namakkal",
    "1/2 jelly 3/4 jelly chips Erode",
    "red clay bricks Erode",
    "UltraTech Ramco Priya cement Erode",
    "tipper lorry transport Erode Tirupur Namakkal",
    "construction materials supply",
    "building aggregates delivery",
  ],
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/icon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title:
      "SSM Transport — Construction Material Suppliers & Tipper Transport in Erode",
    description:
      "Established in 2000 at Moolapalayam, Erode. Direct quarry-to-site tipper transport and daily rates for M-Sand, P-Sand, Gravel, Bricks, and Cement across Erode, Tirupur & Namakkal.",
    url: siteUrl,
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
    title:
      "SSM Transport — Construction Material Suppliers & Tipper Transport in Erode",
    description:
      "Construction material suppliers & tipper transport in Erode since 2000. Daily pricing for M-Sand, P-Sand, Gravel, Bricks, and Cement with same-day delivery.",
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
      className={`${instrumentSans.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#131115] text-[#181316] font-sans selection:bg-[#F7EBEC] selection:text-[#161215]">
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
