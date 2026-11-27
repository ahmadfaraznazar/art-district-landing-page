import type { Metadata } from "next";
import { Inter, Kanit, Fraunces } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const kanit = Kanit({
  variable: "--font-kanit",
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Sonate Residences | Condor Developers — JVT, Dubai",
    template: "%s | Sonate Residences",
  },
  description:
    "A promise of a life elevated. Wellness-inspired studios and 1–3 bedroom apartments by Condor Developers in Jumeirah Village Triangle, Dubai.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${kanit.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-surface-50 text-surface-900"
      >
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
