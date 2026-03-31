import type { Metadata } from "next";
import { Rajdhani, DM_Sans, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/common/WhatsAppButton";
import "./globals.css";

const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PrintDispatch Philippines | Automated 3D Print Farm",
    template: "%s | PrintDispatch Philippines",
  },
  description:
    "The Philippines' first automated precision 3D print farm. Maritime, industrial, and automotive parts printed and delivered in 24-72 hours. Cebu City.",
  keywords: [
    "3D printing Philippines",
    "3D print farm Cebu",
    "marine spare parts Philippines",
    "automotive 3D printing",
    "industrial 3D printing",
    "rapid prototyping Philippines",
    "PETG ASA Nylon printing",
    "reverse engineering Philippines",
  ],
  authors: [{ name: "PrintDispatch Philippines" }],
  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "https://printdispatch.ph",
    siteName: "PrintDispatch Philippines",
    title: "PrintDispatch Philippines | Your Part. Printed Today.",
    description:
      "Automated precision 3D print farm in Cebu. Maritime, industrial, and auto parts delivered in 24-72h.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "PrintDispatch Philippines - Automated 3D Print Farm",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PrintDispatch Philippines | Your Part. Printed Today.",
    description:
      "Automated precision 3D print farm in Cebu. Maritime, industrial, and auto parts delivered in 24-72h.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${rajdhani.variable} ${dmSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-navy">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
