import type { Metadata } from "next";
import "./globals.css";
import { Shell } from "@/components/ui";

export const metadata: Metadata = {
  title: "MeteorScope",
  description: "Position intelligence and transaction diagnostics for Meteora DLMM."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
