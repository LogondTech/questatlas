import ui from "./ui.json" with { type: "json" };
export type Lang = keyof typeof ui;
export const langs = Object.keys(ui) as Lang[];
export const words = ui;
export function path(l: Lang, id = "") {
  if (l === "tr") return id ? "/senaryo/" + id + "/" : "/";
  return "/" + l + "/" + (id ? "stories/" + id + "/" : "");
}
export const licence = "https://creativecommons.org/licenses/by/4.0/";
