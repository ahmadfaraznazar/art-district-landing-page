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
    default: "The Arts District by Binghatti | Studios from AED 525K",
    template: "%s | The Arts District by Binghatti",
  },
  description:
    "The Arts District by Binghatti in Al Rowaiyah First, Dubai: studios from AED 525K, 1BR from AED 850K, 2BR from AED 1.3M. From AED 2,500 a month on a 60/40 plan.",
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
