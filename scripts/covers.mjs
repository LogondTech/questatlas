import { writeFileSync, mkdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as icons from "lucide-react";
import list from "../public/catalog.json" with { type: "json" };
import pictures from "../src/photos.json" with { type: "json" };
const glyphs = {
  "yuri-gagarin": "Orbit",
  "vostok-6": "Globe2",
  "titanic-rescue": "Ship",
  "endurance-expedition": "Sailboat",
  "chile-mine-rescue": "Pickaxe",
  "great-fire-of-london": "Flame",
  "lisbon-earthquake": "Waves",
  "halifax-explosion": "RadioTower",
  "rosetta-stone": "ScrollText",
  "lascaux-cave": "PawPrint",
  "sutton-hoo": "Anchor",
  "antikythera-mechanism": "Cog",
  "terracotta-army": "Swords",
  "ice-man": "MountainSnow",
  "berlin-wall": "BrickWall",
  "salt-march": "Footprints",
  "haitian-revolution": "Flag",
  "first-assembly": "Landmark",
  "south-africa-election": "Vote",
  "panama-canal": "ShipWheel",
  "transcontinental-railroad": "TrainFront",
  "wright-flight": "Plane",
  "four-minute-mile": "Timer",
  "jesse-owens": "Medal",
  "rome-marathon": "Route",
  "boston-261": "Tickets",
  "kinshasa-fight": "Trophy",
  "lake-placid": "Snowflake",
  "seoul-weightlifting": "Dumbbell",
};
const colors = {
  space: "#375783",
  survival: "#91442e",
  history: "#286155",
  archaeology: "#97652f",
  sports: "#603c72",
};
const root = process.argv[2] || "out";
mkdirSync(root + "/art", { recursive: true });
for (const [i, s] of list.entries()) {
  if (!s.year || pictures[s.id]) continue;
  const icon = renderToStaticMarkup(
    createElement(icons[glyphs[s.id]], {
      x: 296,
      y: 116,
      size: 168,
      strokeWidth: 1.25,
      color: "#fff4d8",
    }),
  );
  const angle = (i * 31) % 140;
  const lines = Array.from(
    { length: 18 },
    (_, j) =>
      '<ellipse rx="' + (148 + j * 23) + '" ry="' + (95 + j * 8) + '"/>',
  ).join("");
  writeFileSync(
    root + "/art/" + s.id + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 400"><defs><linearGradient id="ink" x2="1" y2="1"><stop stop-color="' +
      colors[s.category] +
      '"/><stop offset="1" stop-color="#111d27"/></linearGradient></defs><rect width="760" height="400" fill="url(#ink)"/><g fill="none" stroke="#ffedc4" stroke-opacity=".34" transform="translate(380 200) rotate(' +
      angle +
      ')">' +
      lines +
      '</g><circle cx="380" cy="200" r="126" fill="' +
      colors[s.category] +
      '" stroke="#ffedc4"/>' +
      icon +
      "</svg>",
  );
}
