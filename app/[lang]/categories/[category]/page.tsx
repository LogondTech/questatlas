import { Directory, seo } from "../../../Atlas";
import {
  categories,
  type Lang,
  type Category,
} from "../../../../src/languages";
type Props = { params: Promise<{ lang: Lang; category: Category }> };
export function generateStaticParams() {
  return categories.map((category) => ({ category }));
}
export async function generateMetadata({ params }: Props) {
  const { lang, category } = await params;
  return seo(lang, "categories/" + category);
}
export default async function Page({ params }: Props) {
  const { lang, category } = await params;
  return <Directory lang={lang} route={"categories/" + category} />;
}
