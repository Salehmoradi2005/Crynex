import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { Providers } from "./providers";
import "./globals.css";
import type { Viewport } from "next";
import { InstallApp } from "@/components/install-app";

export const viewport: Viewport = {
  themeColor: "#000000"
};

export const metadata: Metadata = {
  metadataBase: new URL("https://crynex.cephcore.ir"),

  title: {
    default: "Crynex | Crypto Market Tracker",
    template: "%s | Crynex",
  },

  description:
    "Track cryptocurrency prices, market capitalization, trading volume, and market trends in real time.",

  applicationName: "Crynex",

  keywords: [
    "crypto tracker",
    "cryptocurrency prices",
    "Bitcoin price",
    "Ethereum price",
    "crypto market",
    "crypto portfolio",
  ],

  openGraph: {
    title: "Crynex | Crypto Market Tracker",
    description:
      "Your gateway to cryptocurrency market insights.",
    url: "https://crynex.com",
    siteName: "Crynex",
    images: [
      {
        url: "/og-image.png",
        width: 1888,
        height: 888,
        alt: "Crynex — Cryptocurrency Tracker",
      },
    ],
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Crynex | Crypto Market Tracker",
    description: "Track the cryptocurrency market with Crynex.",
        images: [
      {
        url: "/https://github.com/Salehmoradi2005/Crynex/blob/main/public/image.png",
        width: 1888,
        height: 888,
        alt: "Crynex — Cryptocurrency Tracker",
      },
    ],
  },

  icons: {
    icon: "/favicon.ico",
    apple: "/logo.png",
  },
};

// Applies the saved theme before first paint to avoid a flash.
const themeScript = `try{var t=JSON.parse(localStorage.getItem("ct-preferences")).state.theme;if(t==="light"){var e=document.documentElement;e.className="light";e.dataset.theme="light"}}catch(_){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-background text-foreground antialiased">
        <InstallApp />
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
