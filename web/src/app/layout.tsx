import type { Metadata } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import "./globals.css";
import { NetworkStatus } from "@/components/NetworkStatus";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/features/theme/Theme-provider";

export const metadata: Metadata = {
  title: "Pathivara vidhya mandir | Make room for wonder",
  description:
    "Pathivara vidhya mandir is an independent day school for curious, thoughtful young people.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning >
      <body className="min-h-full flex flex-col">
        <Script id="portal-install-capture" strategy="beforeInteractive">
          {`window.addEventListener("beforeinstallprompt", function (event) {
            const path = location.pathname;
            const portalRoot = path === "/" && document.querySelector('link[rel="manifest"][href="/manifest.webmanifest"]');
            if (path !== "/auth" && path !== "/auth/" && !portalRoot) return;
            event.preventDefault();
            window.schoolPortalInstallOffer = event;
          });`}
        </Script>
        <ThemeProvider>
          {children}
        </ThemeProvider>
          <NetworkStatus />
          <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
