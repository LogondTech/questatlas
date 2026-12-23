import { Reader, seo } from "../../../Atlas";
import { stories } from "../../../../src/catalog";
type Props = { params: Promise<{ id: string }> };
export function generateStaticParams() {
  return stories.map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const lang = "tr";
  return seo(lang, id);
}
export default async function Page({ params }: Props) {
  const { id } = await params;
  const lang = "tr";
  return <Reader lang={lang} id={id} />;
}
