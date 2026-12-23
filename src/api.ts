import { editions } from "./editions.ts";
import { langs, slug, type Lang } from "./languages.ts";
import { search, markdown } from "./format.ts";
import { repository, type Database } from "./repository.ts";

export async function api(method: string, url: URL, db?: Database) {
  const catalog = repository(db);
  const lang = (url.searchParams.get("lang") ?? "tr") as Lang;
  if (!langs.includes(lang))
    return Response.json({ error: "Invalid language" }, { status: 400 });
  const local = editions[lang];
  const headers: Record<string, string> = {
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
    "Content-Language": lang,
  };
  const json = (value: unknown, status = 200) =>
    Response.json(value, { status, headers });
  if (method !== "GET") {
    headers.Allow = "GET";
    return json({ error: "GET only" }, 405);
  }
  if (url.pathname === "/api/scenarios") {
    const q = url.searchParams.get("q") || "";
    if (q.length > 160)
      return json(
        {
          error: {
            tr: "Arama en fazla 160 karakter olabilir.",
            en: "Use up to 160 characters.",
            de: "Maximal 160 Zeichen.",
            fr: "160 caractères maximum.",
            it: "Massimo 160 caratteri.",
            es: "Máximo 160 caracteres.",
            ar: "الحد الأقصى 160 حرفًا.",
          }[lang],
        },
        400,
      );
    if (lang === "tr") return json(await catalog.list(q));
    const published = db
      ? new Set((await catalog.list("")).map((s) => s.id))
      : null;
    return json(
      search(
        local.filter((s) => !published || published.has(s.id)),
        q,
        lang,
      ),
    );
  }
  const match = url.pathname.match(
    /^\/api\/scenarios\/([a-z0-9-]+)(?:\.(md|json))?$/,
  );
  const entry =
    match && local.find((s) => s.id === match[1] || slug(s.id) === match[1]);
  const original = match && (await catalog.find(entry?.id ?? match[1]));
  const story = original && (lang === "tr" ? original : entry);
  if (!match || !story)
    return json(
      {
        error: {
          tr: "Bulunamadı",
          en: "Not found",
          de: "Nicht gefunden",
          fr: "Introuvable",
          it: "Non trovato",
          es: "No encontrado",
          ar: "غير موجود",
        }[lang],
      },
      404,
    );
  if (match[2])
    headers["Content-Disposition"] =
      'attachment; filename="' + story.id + "." + match[2] + '"';
  if (match[2] === "md")
    return new Response(markdown(story, lang), {
      headers: { ...headers, "Content-Type": "text/markdown; charset=utf-8" },
    });
  return json(story);
}
