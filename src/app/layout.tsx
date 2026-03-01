import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import Providers from "@/components/Providers";
import { SpeedInsights } from "@vercel/speed-insights/next";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Universal Grade Predictor",
  description: "Dynamic grade tracking and what-if simulator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen relative`}>
        {/* 🐯 Thomasian Background Layer: Decoupled from the content to prevent blurring */}
        <div className="fixed inset-0 -z-10 bg-[url('/bg-light.jpg')] dark:bg-[url('/bg-dark.jpg')] bg-cover bg-center bg-fixed bg-no-repeat transition-all duration-500 ease-in-out" />
        
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
        >
          <Providers>
            <ThemeToggle />
            {/* Content wrapper without the heavy z-index or relative positioning that traps modals */}
            <main className="min-h-screen py-10">
              {children}
            </main>
          </Providers>
        </ThemeProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}