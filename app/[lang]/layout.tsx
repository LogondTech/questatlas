import { Frame } from "../SiteHeader";
import { langs, type Lang } from "../../src/languages";
export function generateStaticParams() {
  return langs.filter((l) => l !== "tr").map((lang) => ({ lang }));
}
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  return <Frame lang={(await params).lang as Lang}>{children}</Frame>;
}
