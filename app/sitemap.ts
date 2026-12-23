import { langs, path } from "../src/languages";
import { stories } from "../src/catalog";
export const dynamic = "force-static";
export default function sitemap() {
  return [
    "/katalog/",
    ...langs.flatMap((l) => [path(l), ...stories.map((s) => path(l, s.id))]),
  ].map((p) => ({ url: "https://questatlas.pages.dev" + p }));
}
