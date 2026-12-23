import { Frame } from "../SiteHeader";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Frame lang="tr">{children}</Frame>;
}
