import { Reader, seo } from "../../../Atlas";
import { stories } from "../../../../src/catalog";
import { slug, type Lang } from "../../../../src/languages";
type Props = { params: Promise<{ lang: Lang; id: string }> };
export function generateStaticParams() {
  return stories.map((s) => ({ id: slug(s.id) }));
}
export async function generateMetadata({ params }: Props) {
  const { lang, id } = await params;
  return seo(lang, "stories/" + id);
}
export default async function Page({ params }: Props) {
  const { lang, id } = await params;
  return <Reader lang={lang} id={id} />;
}
