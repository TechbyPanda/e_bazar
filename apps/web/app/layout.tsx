import type { Metadata } from "next";
import localFont from "next/font/local";
import { Navbar } from "@/components/layout/Navbar/Navbar";
import "./globals.css";

// Self-hosted: next/font/google fails in Turbopack dev (font download bug), and this needs no network.
const roboto = localFont({
  src: "./fonts/Roboto-Latin-Variable.woff2",
  weight: "400 700",
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "e_bazar",
  description: "Multi-vendor marketplace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={roboto.variable}>
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
