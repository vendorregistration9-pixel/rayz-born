import type { Metadata, Viewport } from "next";
import { ToastProvider } from "@/components/toast";
import { getSettings } from "@/lib/settings";
import "./globals.css";

// Read the database on every request, so admin changes show at once
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: { default: `${s.brandName} | ${s.tagline}`, template: `%s | ${s.brandName}` }, description: s.metaDescription };
}
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", colorScheme: "only light" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const vars = { "--brand-ink": s.colorPrimary, "--brand-aqua": s.colorAccent } as React.CSSProperties;
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" style={vars}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
