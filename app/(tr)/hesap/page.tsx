import { Header } from "../../SiteHeader";
import type { Metadata } from "next";
import Account from "../../hesap/Account";

export const metadata: Metadata = {
  title: "Hesabım",
  robots: { index: false },
};

export default function Page() {
  return (
    <>
      <Header account lang="tr" />
      <main id="icerik" className="container page-content">
        <h1>Hesabım</h1>
        <p className="page-intro">QuestAtlas profilini ve oturumunu yönet.</p>
        <Account lang="tr" />
      </main>
    </>
  );
}
