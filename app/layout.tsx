import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./site.css";
import { SiteFooter, SiteHeader } from "./SiteHeader";

export const metadata: Metadata = {
  title: {
    default: "QuestAtlas — Oyun senaryosu kütüphanesi",
    template: "%s | QuestAtlas",
  },
  description:
    "Türkçe oyun senaryolarını keşfet, alternatif finalleri oku ve Markdown veya JSON olarak indir.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <a className="skip-link" href="#icerik">
          İçeriğe geç
        </a>
        <SiteHeader />
        <main id="icerik">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
