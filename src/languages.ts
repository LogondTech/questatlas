import { pageNumbers, catalogRoute } from "./browse.ts";
import ui from "./locale-data.cjs";
export type Lang = keyof typeof ui;
export type Category = keyof typeof ui.tr.categories;
export const categories = Object.keys(ui.tr.categories) as Category[];
export const langs = Object.keys(ui) as Lang[];
export const words = ui;
export const licence = "https://creativecommons.org/licenses/by/4.0/";
export const github = "https://github.com/LogondTech/questatlas";
export const origin = "https://questatlas.pages.dev";
const slugs: Record<string, string> = {
  yanki: "echo-station",
  fener: "fog-watch",
  bahce: "hourglass-garden",
};
export function slug(id: string) {
  return slugs[id] ?? id;
}
export function url(l: Lang, route = "") {
  return !route && l === "tr"
    ? "/"
    : "/" + l + "/" + (route ? route + "/" : "");
}
export function path(l: Lang, id = "") {
  return url(l, id ? "stories/" + slug(id) : "");
}
export function download(l: Lang, id: string) {
  return "/downloads/" + l + "/" + slug(id);
}
export function pages(count: number) {
  return [
    "",
    ...pageNumbers(count).map(catalogRoute),
    "developers",
    "sitemap",
    "privacy",
    "cookies",
    "categories",
    ...categories.map((c) => "categories/" + c),
  ];
}
