import data from "../public/catalog.json" with { type: "json" };
import type { Story } from "./story.ts";
import { search as filter } from "./format.ts";
export const stories: Story[] = data;
export const search = (q?: string) => filter(stories, q);
export const get = (id: string) => stories.find((s) => s.id === id);
