import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import ThemeToggle from "./components/Theme/ThemeToggle";
import ScrollProgressBar from "./components/Motion/ScrollProgressBar";
import CustomCursor from "./components/Motion/CustomCursor";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Portfolio | Kylian Houedec",
  description: "Portfolio de Kylian Houedec — projets, compétences et parcours.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <Script id="theme-init" strategy="beforeInteractive">
          {`(() => {
            try {
              const savedTheme = localStorage.getItem("portfolio-theme");
              const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
              document.documentElement.classList.toggle("dark", savedTheme ? savedTheme === "dark" : prefersDark);
            } catch {
              document.documentElement.classList.toggle("dark", window.matchMedia("(prefers-color-scheme: dark)").matches);
            }
          })();`}
        </Script>
        <ScrollProgressBar />
        <CustomCursor />
        {children}
        <ThemeToggle />
      </body>
    </html>
  );
}
