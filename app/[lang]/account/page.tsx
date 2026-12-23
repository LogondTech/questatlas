import { Header } from "../../SiteHeader";
import { words, type Lang } from "../../../src/languages";
import Account from "../../hesap/Account";
import labels from "../../hesap/labels.json";
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) {
  return {
    title: words[(await params).lang].account + " | QuestAtlas",
    robots: { index: false },
  };
}
export default async function Page({ params }: Props) {
  const { lang } = await params;
  return (
    <>
      <Header lang={lang} route="account" />
      <main id="icerik" className="container page-content">
        <h1>{words[lang].account}</h1>
        <p className="page-intro">{labels[lang].intro}</p>
        <Account lang={lang} />
      </main>
    </>
  );
}
