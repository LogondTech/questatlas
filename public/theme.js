(() => {
  const supported = ["tr", "en", "de", "fr", "it", "es", "ar"];
  let preferred;
  try {
    document.documentElement.dataset.theme =
      localStorage.getItem("questatlas-theme") === "light" ? "light" : "dark";
    preferred = localStorage.getItem("questatlas-language");
  } catch {}
  if (location.pathname === "/") {
    const language =
      [preferred, ...(navigator.languages || [navigator.language])]
        .map((value) => value?.toLowerCase().split("-")[0])
        .find((value) => supported.includes(value)) || "en";
    location.replace("/" + language + "/" + location.search + location.hash);
  }
})();
