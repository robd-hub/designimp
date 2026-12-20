import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.designimp.com"),
  title: {
    default: "Design Imp | Websites and enquiry systems for small businesses",
    template: "%s — Design Imp",
  },
  description:
    "Rob Doughty builds websites and enquiry systems for small businesses from Lincoln, including financial advisers and mortgage brokers. Fixed prices, one person from start to finish.",
  openGraph: {
    type: "website",
    siteName: "Design Imp",
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <a
          href="#main-content"
          className="absolute left-4 top-4 z-[200] -translate-y-20 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-transform duration-150 focus:translate-y-0"
        >
          Skip to main content
        </a>
        {children}
        <Analytics />
        {/* apply a saved light theme before the page draws (ThemeToggle.tsx); suppressHydrationWarning above is for this */}
        <Script id="theme" strategy="beforeInteractive">
          {`try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`}
        </Script>
      </body>
    </html>
  );
}
