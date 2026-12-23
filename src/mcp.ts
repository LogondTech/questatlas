import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { search, get } from "./catalog.ts";
const server = new McpServer({ name: "questatlas", version: "1.0.0" });
const result = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data) }],
});
server.registerTool(
  "search_scenarios",
  {
    description: "Search Turkish game scenarios by title, genre or theme",
    inputSchema: { q: z.string().optional() },
  },
  ({ q }) =>
    result(
      search(q).map(({ id, title, genre, summary, license }) => ({
        id,
        title,
        genre,
        summary,
        license,
      })),
    ),
);
server.registerTool(
  "get_scenario",
  {
    description: "Read a full scenario including endings and terms",
    inputSchema: { id: z.string() },
  },
  ({ id }) =>
    get(id)
      ? result(get(id))
      : { ...result("Unknown scenario"), isError: true },
);
await server.connect(new StdioServerTransport());
