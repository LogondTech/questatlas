import { search, markdown } from "./format.js";
const $ = (s) => document.querySelector(s);
$("#examples").innerText =
  location.origin +
  "/api/scenarios?q=ay\n" +
  location.origin +
  "/api/scenarios/yanki";
function art(id) {
  const [sky, light, shape] = {
    yanki: [
      "#463781",
      "#ffd8c5",
      '<ellipse cx="198" cy="85" rx="133" ry="17" transform="rotate(-24 198 85)" fill="none" stroke="#fff9" stroke-width="4"/><path d="M77 64h42v10H77zM94 58h8v22h-8z"/>',
    ],
    fener: [
      "#145165",
      "#f9bc77",
      '<path fill="#fff6bd99" d="M193 72L0 31V92Z"/><path d="M175 156L187 74H205L215 156ZM181 65L196 50L211 65Z"/><path fill="#fff9c3" d="M188 65h16v9h-16z"/>',
    ],
    bahce: [
      "#ad503d",
      "#ffe09a",
      '<path d="M195 161L190 102Q124 117 134 78Q111 47 166 51Q195 10 220 48Q284 47 258 88Q259 116 205 102L210 161Z"/>',
    ],
  }[id] || ["#444", "#ddd", ""];
  return `<svg viewBox="0 0 400 200" aria-hidden="true"><defs><linearGradient id="g${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${light}"/></linearGradient></defs><rect width="400" height="200" fill="url(#g${id})"/>${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 137) % 400}" cy="${(i * i * 7) % 116}" r=".8" fill="white"/>`).join("")}<circle cx="198" cy="85" r="59" fill="${light}"/><g fill="#151829">${shape}<path opacity=".55" d="M0 115L75 152L145 121L249 162L325 105L400 145V200H0Z"/><path d="M0 166L95 183L196 140L274 170L400 138V200H0Z"/></g></svg>`;
}
const main = $("main"),
  q = $("#query"),
  genre = $("#genre");
$("#open-guide").onclick = () => $("#guide").showModal();
$("#close-guide").onclick = () => $("#guide").close();
async function init() {
  const stories = await (await fetch("/catalog.json")).json();
  for (const g of new Set(stories.map((s) => s.genre)))
    genre.add(new Option(g, g));
  function render() {
    main.replaceChildren();
    for (const s of search(stories, q.value)) {
      if (genre.value && genre.value !== s.genre) continue;
      const card = $("template").content.firstElementChild.cloneNode(true);
      if (/^[a-z0-9-]+$/.test(s.id))
        card.firstElementChild.innerHTML = art(s.id);
      card.querySelector("small").textContent =
        s.genre +
        "  ·  " +
        s.minutes +
        " dk  ·  " +
        s.choices.length +
        " final";
      card.querySelector("h2").textContent = s.title;
      card.querySelector("p").textContent = s.summary;
      card.querySelector("pre").textContent = [
        s.cast,
        s.mechanic,
        ...s.tasks.map((t, i) => i + 1 + ". " + t),
        s.dialogue,
        ...s.choices.map((c) => c.action + " → " + c.ending),
        s.license,
      ].join("\n\n");
      card.querySelectorAll("a").forEach((a, i) => {
        a.download = s.id + (i ? ".json" : ".md");
        a.href = "/api/scenarios/" + a.download;
        a.onclick = () => {
          const data = i ? JSON.stringify(s, null, 2) : markdown(s);
          const url = URL.createObjectURL(
            new Blob([data], {
              type: i ? "application/json" : "text/markdown",
            }),
          );
          a.href = url;
          setTimeout(() => URL.revokeObjectURL(url), 30000);
        };
      });
      main.append(card);
    }
    $("#count").textContent = main.childElementCount + " senaryo";
    if (!main.childElementCount)
      main.textContent = "Sonuç bulunamadı. Türü veya aramayı değiştir.";
  }
  q.oninput = genre.onchange = render;
  render();
}
init().catch(() => (main.textContent = "Katalog yüklenemedi. Sayfayı yenile."));
