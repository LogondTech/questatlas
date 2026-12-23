import { Directory, seo } from "../../Atlas";
import type { Lang } from "../../../src/languages";
type Props = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: Props) {
  return seo((await params).lang, "developers");
}
export default async function Page({ params }: Props) {
  return <Directory lang={(await params).lang} route="developers" />;
}
