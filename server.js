import { server } from "./http.js";
import { execFile } from "node:child_process";

const host = "127.0.0.1";
const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  console.error("PORT için 0 ile 65535 arasında bir tam sayı kullanın.");
  process.exit(1);
}

function listen(requestedPort) {
  function onError(error) {
    if (error.code === "EADDRINUSE" && !process.env.PORT && requestedPort) {
      console.warn("3000 portu dolu. Boş bir port seçiliyor.");
      return listen(0);
    }
    console.error("Sunucu başlatılamadı.", error.message);
    process.exitCode = 1;
  }
  server.once("error", onError);
  server.listen(requestedPort, host, () => {
    server.off("error", onError);
    const url = "http://" + host + ":" + server.address().port;
    console.log("QuestAtlas hazır → " + url + "\nDurdurmak için Ctrl+C");
    if (process.platform === "win32" && process.argv.includes("--open")) {
      execFile(
        "rundll32.exe",
        ["url.dll,FileProtocolHandler", url],
        (error) => {
          if (error) console.warn("Adresi tarayıcıda açın.", url);
        },
      );
    }
  });
}
listen(port);
