import { langs, path, url, pages, origin } from "../src/languages";
import { stories } from "../src/catalog";
export const dynamic = "force-static";
export default function sitemap() {
  return langs
    .flatMap((l) => [
      ...pages(stories.length).map((route) => url(l, route)),
      ...stories.map((s) => path(l, s.id)),
    ])
    .map((route) => ({ url: origin + route }));
}
