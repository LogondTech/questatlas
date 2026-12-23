import { Home, seo } from "../Atlas";
import type { Lang } from "../../src/languages";
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) {
  return seo((await params).lang);
}
export default async function Page({ params }: Props) {
  return <Home lang={(await params).lang} />;
}
