import type { Metadata } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "DV Leerplatform — DaCapo College",
  description:
    "Next-Gen Digitale Vaardigheden Leerplatform voor brugklas VMBO",
  keywords: ["digitale vaardigheden", "brugklas", "vmbo", "dacapo college"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
