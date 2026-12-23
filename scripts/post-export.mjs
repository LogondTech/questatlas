import { appendFileSync } from "node:fs";
for (const lang of ["tr", "en", "de", "fr", "it", "es", "ar"]) {
  for (const [old, id] of Object.entries({
    yanki: "echo-station",
    bahce: "hourglass-garden",
    fener: "fog-watch",
    "apollo-13": "apollo-13",
  })) {
    for (const ext of ["md", "json"])
      appendFileSync(
        "out/_redirects",
        "/indirme/" +
          (lang === "tr" ? "" : lang + "/") +
          old +
          "." +
          ext +
          " /downloads/" +
          lang +
          "/" +
          id +
          "." +
          ext +
          " 301\n",
      );
  }
}
