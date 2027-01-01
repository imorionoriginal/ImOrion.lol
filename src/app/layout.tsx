import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import Search from "@/components/Search";
import Sky from "@/components/Sky";
import { SITE } from "@/content/site";
import { PlayerProvider } from "@/lib/player";
import "./globals.css";

const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} - ${SITE.roles}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    url: SITE.url,
    title: SITE.name,
    description: SITE.description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: "#040407",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={mona.variable}
    >
      <body>
        <PlayerProvider>
          <Sky />
          {children}
          <Search />
        </PlayerProvider>
      </body>
    </html>
  );
}
