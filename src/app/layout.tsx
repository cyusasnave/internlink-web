import type { Metadata, Viewport } from "next";
import "./globals.css";
import { themeBootScript } from "@/lib/theme-boot";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: { default: "UR InternLink", template: "%s · UR InternLink" },
  applicationName: "UR InternLink",
  appleWebApp: { capable: true, title: "InternLink", statusBarStyle: "default" },
  description: "ICT internships for School of ICT students at the University of Rwanda. One profile, many applications, every status in one place.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Android: the keyboard shrinks the page instead of covering the message box.
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F7F7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
