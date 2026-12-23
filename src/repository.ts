import type { Story } from "./story.ts";
import { stories, get } from "./catalog.ts";
import { search } from "./format.ts";

type Row = { payload: string };
interface Statement {
  bind(id: string): Statement;
  first(): Promise<Row | null>;
  all(): Promise<{ results: Row[] }>;
}
export interface Database {
  prepare(sql: string): Statement;
}

export function repository(db?: Database) {
  return {
    async list(q: string) {
      if (!db) return search(stories, q);
      const { results } = await db
        .prepare(
          "SELECT payload FROM scenarios WHERE published=1 ORDER BY position",
        )
        .all();
      return search(
        results.map((row) => JSON.parse(row.payload)),
        q,
      );
    },
    async find(id: string): Promise<Story | undefined> {
      if (!db) return get(id);
      const row = await db
        .prepare("SELECT payload FROM scenarios WHERE id=? AND published=1")
        .bind(id)
        .first();
      return row ? JSON.parse(row.payload) : undefined;
    },
  };
}
