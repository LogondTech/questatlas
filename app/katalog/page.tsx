import type { Metadata } from "next";
import { stories } from "../../src/catalog";
import Library from "./Library";

export const metadata: Metadata = { title: "Senaryo kataloğu" };

export default function Page() {
  return (
    <div className="container page-content">
      <h1>Senaryo kataloğu</h1>
      <p className="page-intro">
        Oyun türüne, süreye veya final sayısına göre bir hikâye bul.
      </p>
      <Library stories={stories} />
    </div>
  );
}
