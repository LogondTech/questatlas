import type { Story } from "./story.ts";
import type { Lang } from "./languages.ts";
import { stories } from "./catalog.ts";
import translations from "./edition-data.cjs";
export const editions: Record<Lang, Story[]> = { tr: stories, ...translations };
