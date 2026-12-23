# QuestAtlas · Codex devir notu

## Öncelik

Kullanıcı gizli `LogondTech/questatlas` deposundaki `main` dalının Cloudflare Pages ücretsiz planında `https://questatlas.pages.dev` adresine yayımlanmasını ve yeni gönderimlerin otomatik yayımlanmasını istiyor. Kullanıcıya Türkçe yanıt ver. İlk iş olarak kaynak dalı ve canlı durumu yeniden kontrol et. Ücretli plan veya harcama limiti değişikliği yapılmadı.

## Son doğrulama ve yayın takibi

- main gönderimi Cloudflare Pages derlemesini otomatik tetikledi (4167ae5). Pages Functions derleyicisi Wrangler 3.114.17 JSON import özniteliklerini okuyamadığı için src/catalog-data.cjs kullanılır. Uyumluluk testi için `npx wrangler@3.114.17 pages functions build --outdir=dist/pages-v3` çalıştır.

- Kullanıcı Cloudflare Pages için GitHub kaynağını LogondTech/questatlas, üretim dalını main, ön ayarı None, derleme komutunu `npm run check`, çıktıyı `out` ve Node sürümünü 24 olarak bildirdi. GitHub Actions kullanma. Mevcut bağlantıyı kontrol etmeden ikinci bir proje oluşturma.
- Node 24 ile yedi test, statik dışa aktarım, tip kontrolü, Functions derlemesi ve yerel D1 smoke testi geçti. e06af3e ile otomatik yayın ve canlı smoke testi geçti. Yeni gönderimden sonra tekrar kontrol et.
- Pages → Deployments altında üretim dağıtımının durumunu ve commit kimliğini `git rev-parse origin/main` ile karşılaştır. Dağıtım yoksa otomatik üretim yayınını ve Cloudflare GitHub uygulamasının bu depoya erişimini denetle. Başarısız derlemede ilk hatayı incele.
- Canlı testi `node --use-env-proxy scripts/smoke.mjs --production` ile çalıştır. Cloudflare API erişimi varsa `npm run verify:pages` ile aktif sürümü de kontrol et. Gizli değerleri repoya, loglara veya sohbete yazma.
- D1 ve GitHub OAuth ayrıca yapılandırılır. README göçler, seed ve ilk yönetici rolü için adımları içerir. Canlı OAuth doğrulanmadı.

## Kaynak haritası

- `app/` Next.js App Router arayüzü, katalog, detaylar ve hesap yönetimi. `public/catalog.json` Türkçe kataloğun ana kaynağı. Her değişikliği public/i18n içindeki altı çeviriye de uygula. Senaryo metinleri CC BY 4.0 lisanslıdır. Statik detaylar ve indirmeler derleme sırasında oluşur.
- `src/api.ts`, `src/repository.ts` ve `functions/api/` REST ve D1 katmanları. D1 yokken katalog dosyadan okunur. D1 bağlıysa katalog değişikliklerini seed ile eşitle. Hesap istekleri önbellek dışındadır.
- `src/mcp.ts` ve `mcp.js` yerel stdio araçları. `npm run dev` yalnızca arayüzü, `npm start` Pages sunucusunu çalıştırır. D1 testi için `npm run build` ardından `npm run preview:d1` ve ikinci terminalde `npm run smoke` kullan.

## Yayın kontrol listesi

- İç bağlantılarda `src/languages.ts` yardımcılarını kullan. Sayfa geçişlerinde İngilizce yolları ve dil kodunu koru. Eski adresleri 301 ile yönlendir.
- Mobilde ve masaüstünde dil menüsünde yalnızca güncel dil işaretlenmeli. Arapça hizasını, Escape ile kapanmayı, sayfa korunmasını ve REST/MCP dilini denetle.
- Her tarihsel konuda en az on kaynaklı olay, her türde en az on ayrı öykü, yedi dilde aynı kaynak ve tarih, ayrı kurgu etiketi, görsel lisansları ve özgün anlatım koşullarını koru. Kaynak metni ile çevirileri editoryal açıdan karşılaştır.
- Gizlilik metinlerini veri akışı ve çerez süreleriyle eşleştir. Depo görünürlüğünü kullanıcı yönetiyor.
- Öykülerde eklenme zamanı ile olay yılını ayrı tut. Eklenme zamanına göre sıralamayı, filtreli sayfa bağlantılarını ve mobilde iki sütunlu katalog düzenini denetle. Zekâ oyunlarında çözümü ve Arapça rakam girişini test et.
- Her hikâye yalnızca kendi ana kategorisinde sayılır. Boş türlerin hedefe ulaşmadığını ayrıca raporla.
