import { writeFileSync, mkdirSync } from "node:fs";
import list from "../public/catalog.json" with { type: "json" };
import pictures from "../src/photos.json" with { type: "json" };
// Print the identifying detail from each event in the archive's type specimens.
const marks = {
  "yuri-gagarin": "108 min",
  "vostok-6": "48 ↻",
  "titanic-rescue": "02:20",
  "endurance-expedition": "Endurance",
  "chile-mine-rescue": "33",
  "great-fire-of-london": "1666",
  "lisbon-earthquake": "1 XI",
  "halifax-explosion": "09:04",
  "rosetta-stone": "Α Β Γ",
  "lascaux-cave": "Lascaux",
  "sutton-hoo": "27 m",
  "antikythera-mechanism": "223",
  "terracotta-army": "Qin",
  "ice-man": "Ötzi",
  "berlin-wall": "9 XI",
  "salt-march": "Dandi",
  "haitian-revolution": "Haïti",
  "first-assembly": "23 IV",
  "south-africa-election": "27 IV",
  "panama-canal": "Ancon",
  "transcontinental-railroad": "1869",
  "wright-flight": "12 s",
  "four-minute-mile": "3:59.4",
  "jesse-owens": "4 × 1°",
  "rome-marathon": "2:15:16",
  "boston-261": "261",
  "kinshasa-fight": "VIII",
  "lake-placid": "4 – 3",
  "seoul-weightlifting": "342.5 kg",
};
const inks = ["#a74127", "#1d5164", "#2a4936", "#84462c", "#34375a"];
const root = process.argv[2] || "out";
mkdirSync(root + "/art", { recursive: true });
for (const [i, s] of list.entries()) {
  if (!s.year || pictures[s.id]) continue;
  const mark = marks[s.id] ?? String(s.year);
  const lines = Array.from({ length: 17 }, (_, n) => {
    const d = n * 12;
    return {
      sports: "M-20 " + d + " Q360 " + (540 + d) + " 780 " + (30 + d),
      space: "M" + d + " 420Q240 " + d + " 780 " + (d - 80),
      history: "M" + d + " 420L" + (d + 490) + " -20",
      archaeology:
        "M-10 " +
        (d + 160) +
        "Q250 " +
        d +
        " 400 " +
        (d + 180) +
        "T770 " +
        (d + 240),
      survival:
        "M-10 " +
        (d + 160) +
        "L190 " +
        d +
        " 350 " +
        (d + 110) +
        " 560 " +
        (d - 50) +
        " 780 " +
        (d + 100),
    }[s.category];
  })
    .map((d) => '<path d="' + d + '"/>')
    .join("");
  writeFileSync(
    root + "/art/" + s.id + ".svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 400"><rect width="760" height="400" fill="${inks[i % 5]}"/><g fill="none" stroke="#ffedc4" stroke-opacity=".3" stroke-width="2">${lines}</g><text x="380" y="240" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="${Math.min(170, Math.floor(765 / mark.length))}" fill="#fff1cc">${mark}</text></svg>`,
  );
}
