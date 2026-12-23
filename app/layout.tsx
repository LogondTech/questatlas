import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./site.css";

export const metadata: Metadata = {
  title: "QuestAtlas • Oyun senaryoları",
  description:
    "Türkçe oyun senaryolarını keşfet, alternatif finalleri oku ve Markdown veya JSON olarak indir.",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
