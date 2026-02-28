import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";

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
      <body 
        className={`${inter.className} min-h-screen transition-colors duration-500 ease-in-out
          bg-[url('/bg-light.jpg')] dark:bg-[url('/bg-dark.jpg')] 
          bg-cover bg-center bg-fixed bg-no-repeat`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
        >
          <ThemeToggle />
          
          {/* Added id and transition-all for the blur effect */}
          <main 
            id="main-content" 
            className="relative z-10 min-h-screen transition-all duration-500 py-10"
          >
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}