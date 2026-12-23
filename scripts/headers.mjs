import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

// Preserve Next's script order and keep the CSP independent of catalog size.
const scriptDir = "out/atlas-scripts";
mkdirSync(scriptDir, { recursive: true });
function exportScripts(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      exportScripts(path);
    } else if (entry.name.endsWith(".html")) {
      const html = readFileSync(path, "utf8").replace(
        /<script\b([^>]*)>([\s\S]*?)<\/script>/g,
        (tag, attributes, body) => {
          if (!body || /\bsrc\s*=/.test(attributes)) return tag;
          const name = createHash("sha256").update(body).digest("hex") + ".js";
          writeFileSync(join(scriptDir, name), body);
          return `<script${attributes} src="/atlas-scripts/${name}"></script>`;
        },
      );
      writeFileSync(path, html);
    }
  }
}
exportScripts("out");
writeFileSync("out/_headers", readFileSync("scripts/headers.template", "utf8"));
