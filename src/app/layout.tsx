import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import QueryProvider from "../../providers/query-client";
import { ThemeProvider } from "../../providers/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/features/auth/auth-provider";
import { getAuthSnapshot } from "@/lib/auth-snapshot.server";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Wehadir",
    template: "%s — Wehadir",
  },
  description:
    "Wehadir — absensi karyawan (clock in/out) dengan bukti foto, pengajuan cuti & izin, dan review absensi oleh HR.",
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#19335A",
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const snapshot = await getAuthSnapshot();

  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${inter.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-svh antialiased">
        <ThemeProvider>
          <QueryProvider>
            <AuthProvider initialAuth={snapshot?.auth}>
              <TooltipProvider delayDuration={250}>
                {children}
                <Toaster
                  position="top-right"
                  offset={72}
                  richColors
                  closeButton
                />
              </TooltipProvider>
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
