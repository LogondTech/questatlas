import type { Story } from "./story.ts";
export const pageSize = 20;
export function belongs(s: Story, category?: string | null) {
  return !category || s.category === category || s.genres.includes(category);
}
export function ordered(list: Story[], oldest = false) {
  return list.toSorted(
    (a, b) =>
      (oldest ? 1 : -1) * (Date.parse(a.addedAt) - Date.parse(b.addedAt)),
  );
}
export function catalogRoute(page: number) {
  return page === 1 ? "catalog" : "catalog/page/" + page;
}
export function pageNumbers(count: number) {
  return Array.from({ length: Math.ceil(count / pageSize) }, (_, i) => i + 1);
}
