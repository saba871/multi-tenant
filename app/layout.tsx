import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/common/header";
import Footer from "@/components/common/footer";
import { Suspense } from "react";
import UserSync from "@/components/common/user-sync";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "DocumentAI - AI Powered Multi-tenant Document Analysis",
  description: "Analyze and collaboration on documents with gemini AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
          <div className="min-h-screen flex flex-col">
            <Suspense fallback={null}>
              <UserSync />
            </Suspense>

            <Suspense fallback={null}>
              <Header />
            </Suspense>

            <main className="flex-1">{children}</main>

            <Footer />
            <Toaster position="top-right" richColors />
          </div>
        </body>
      </html>
    </ClerkProvider>
  );
}
