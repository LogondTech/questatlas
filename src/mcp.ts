import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { search } from "./format.ts";
import { editions } from "./editions.ts";
import { langs, slug, type Lang } from "./languages.ts";
const language = z.enum(langs as [Lang, ...Lang[]]).optional();
const server = new McpServer({ name: "questatlas", version: "1.0.0" });
const result = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data) }],
});
server.registerTool(
  "search_scenarios",
  {
    description: "Search multilingual game scenarios by title, genre or theme",
    inputSchema: { q: z.string().optional(), lang: language },
  },
  ({ q, lang = "tr" }) =>
    result(
      search(editions[lang], q, lang).map(
        ({ id, title, genre, summary, license }) => ({
          id,
          title,
          genre,
          summary,
          license,
        }),
      ),
    ),
);
server.registerTool(
  "get_scenario",
  {
    description: "Read a full scenario including endings and terms",
    inputSchema: { id: z.string(), lang: language },
  },
  ({ id, lang = "tr" }) => {
    const story = editions[lang].find((s) => s.id === id || slug(s.id) === id);
    return story
      ? result(story)
      : { ...result("Unknown scenario"), isError: true };
  },
);
await server.connect(new StdioServerTransport());
