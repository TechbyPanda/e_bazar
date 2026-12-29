import type { Metadata } from "next";
import localFont from "next/font/local";
import { Navbar } from "@/components/layout/Navbar/Navbar";
import { ToastProvider } from "@/components/ui/Toast/ToastProvider";
import { APP_NAME } from "@/constants/app";
import "./globals.css";

// Self-hosted: next/font/google fails in Turbopack dev (font download bug), and this needs no network.
const roboto = localFont({
  src: "./fonts/Roboto-Latin-Variable.woff2",
  weight: "400 700",
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  // Pages set only their own title ("Cart"); the template adds the app name.
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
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
        <ToastProvider>
          <Navbar />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
