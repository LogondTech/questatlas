import { cpSync, rmSync } from "node:fs";

// Keep dashboard uploads separate from the Git-integrated Pages output.
const directory = new URL("../dist/pages/", import.meta.url);
rmSync(directory, { recursive: true, force: true });
cpSync(new URL("../out/", import.meta.url), directory, { recursive: true });
cpSync(new URL("../dist/functions/index.js", import.meta.url), new URL("_worker.js", directory));
