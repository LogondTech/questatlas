import type { Story } from "./story.ts";
import type { Lang } from "./languages.ts";
import { stories } from "./catalog.ts";
import en from "../public/i18n/en.json" with { type: "json" };
import de from "../public/i18n/de.json" with { type: "json" };
import fr from "../public/i18n/fr.json" with { type: "json" };
import it from "../public/i18n/it.json" with { type: "json" };
import es from "../public/i18n/es.json" with { type: "json" };
import ar from "../public/i18n/ar.json" with { type: "json" };
export const editions: Record<Lang, Story[]> = {
  tr: stories,
  en,
  de,
  fr,
  it,
  es,
  ar,
};
