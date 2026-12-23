import { Directory, seo } from "../../../../Atlas";
import { catalogRoute, pageNumbers } from "../../../../../src/browse";
import { stories } from "../../../../../src/catalog";
import type { Lang } from "../../../../../src/languages";
type Props = { params: Promise<{ lang: Lang; number: string }> };
export function generateStaticParams() {
  return pageNumbers(stories.length)
    .slice(1)
    .map((n) => ({ number: String(n) }));
}
export async function generateMetadata({ params }: Props) {
  const { lang, number } = await params;
  return seo(lang, catalogRoute(Number(number)));
}
export default async function Page({ params }: Props) {
  const { lang, number } = await params;
  return <Directory lang={lang} route={catalogRoute(Number(number))} />;
}
