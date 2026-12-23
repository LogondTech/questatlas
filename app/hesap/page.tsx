import type { Metadata } from "next";
import Account from "./Account";

export const metadata: Metadata = { title: "Hesabım" };

export default function Page() {
  return (
    <div className="container page-content">
      <h1>Hesabım</h1>
      <p className="page-intro">QuestAtlas profilini ve oturumunu yönet.</p>
      <Account />
    </div>
  );
}
