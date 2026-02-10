import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { getAuthRuntimeStatus } from "@/lib/auth-runtime";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "StepBack",
  description: "Real-time voice AI coaching",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const authEnabled = getAuthRuntimeStatus().enabled;

  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans">
        {authEnabled ? <SessionProvider>{children}</SessionProvider> : children}
      </body>
    </html>
  );
}
