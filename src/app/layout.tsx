import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { metadata as siteMetadata } from "@/config";
import { AuthProvider, HouseholdProvider } from "@/contexts";
import { AuthGuard } from "@/features/auth/components/AuthGuard";
import { Providers } from "./providers";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = siteMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <Providers>
          <AuthProvider>
            <HouseholdProvider>
              <AuthGuard>{children}</AuthGuard>
            </HouseholdProvider>
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}
