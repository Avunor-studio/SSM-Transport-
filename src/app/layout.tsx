import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "SSM Transport — Construction Materials & Aggregate Supply",
  description:
    "Reliable tipper transport and daily bulk pricing for M-Sand, P-Sand, Gravel, Bricks, and Cement.",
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
