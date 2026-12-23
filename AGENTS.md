# QuestAtlas · Codex devir notu

## Öncelik

Kullanıcı gizli `LogondTech/questatlas` deposundaki `main` dalının Cloudflare Pages ücretsiz planında `https://questatlas.pages.dev` adresine yayımlanmasını ve yeni gönderimlerin otomatik yayımlanmasını istiyor. Kullanıcıya Türkçe yanıt ver. İlk iş olarak kaynak dalı ve canlı durumu yeniden kontrol et. Ücretli plan veya harcama limiti değişikliği yapılmadı.

## Son doğrulama

- `128401b` üzerinde Node 24 ile `npm run check` geçti. Yerel değişikliklerle yedi test, statik dışa aktarım, tip kontrolü ve Pages Functions derlemesi başarılı. Yerel D1 bağlı Pages paketinde `npm run smoke` geçti.
- Canlı yayın ve otomatik dağıtım henüz doğrulanmadı. Kullanıcı Cloudflare tokenını, hesap kimliğini ve GitHub iznini eklediğini bildirdi. Son çalıştırmada Codex işleminde iki Cloudflare değişkeni de yoktu. Wrangler oturum açmamıştı.
- [Tek seferlik GitHub Actions kurulumu](https://github.com/LogondTech/questatlas/actions/runs/51428992199) hesap ödemesi veya harcama limiti nedeniyle runner başlamadan durdu. Bu sonuç tokenın geçerliliği hakkında bilgi vermiyor. GitHub Secrets değerleri Codex sürecine kendiliğinden gelmez.
- Bu ortamda canlı smoke testi ENOTFOUND verdi, hedef adrese yapılan HTTP denemesi proxy 403 ile durdu. Alan adının kullanılabilirliği ve üretim durumu Cloudflare hesabından kontrol edilmeli.

## Yayına devam

1. `git status -sb`, `git fetch origin main` ve `git log -1 origin/main` ile güncel dalı doğrula. Node 24, `npm ci` ve `npm run check` kullan.
2. `CLOUDFLARE_ACCOUNT_ID` ve `CLOUDFLARE_API_TOKEN` varlığını değerleri yazdırmadan kontrol et. Varsa `node scripts/ensure-pages.mjs` çalıştır. Bu komut Pages API ile GitHub kaynaklı projeyi oluşturur veya mevcut ayarları doğrular. Mevcut hatalı ayarları otomatik değiştirmez. GitHub Actions çalışabiliyorsa aynı komutu repository secrets ile `gh workflow run setup-pages.yml --ref main` tetikler.
3. Alternatif kurulum Cloudflare panelinden **Workers & Pages → Create application → Continue to Pages → Import an existing Git repository** yoludur. GitHub uygulamasının bu özel depoya erişimini doğrula. Üretim dalı `main`, otomatik üretim yayını açık, proje `questatlas`, ön ayar None, komut `npm run check`, çıktı `out`, Node 24. Yerleşik Git bağlantısı sonraki yayınları Cloudflare tarafında çalıştırır. İlk kurulumda Direct Upload seçmek sonradan Git entegrasyonuna geçişi engeller.
4. İlk kurulumdan sonra `npm run verify:pages` kullan. Son üretim dağıtımının başarılı durumunu ve commit SHA’sını `git rev-parse origin/main` ile karşılaştır. Bir sonraki main gönderiminde otomatik dağıtımın tetiklendiğini doğrula. `QUESTATLAS_BASE_URL=https://questatlas.pages.dev npm run smoke` ile canlı içeriği test et. Sonucu bu nota işle.
5. D1 ve GitHub OAuth yapılandırması ayrıca gerekir. [README](README.md) göçler, seed ve ilk yönetici rolü için adımları içerir. Giriş testi taklit sağlayıcı ve SQLite ile geçti. Canlı OAuth doğrulanmadı. Gizli değerleri repoya, loglara veya sohbete yazma.

## Kaynak haritası

- `app/` Next.js App Router arayüzü, katalog, detaylar ve hesap yönetimi. `public/catalog.json` üç Türkçe senaryonun ana kaynağı. Statik detaylar ve indirmeler derleme sırasında oluşur.
- `src/api.ts`, `src/repository.ts` ve `functions/api/` REST ve D1 katmanları. D1 yokken katalog dosyadan okunur. D1 bağlıysa katalog değişikliklerini seed ile eşitle. Hesap istekleri önbellek dışındadır.
- `src/mcp.ts` ve `mcp.js` yerel stdio araçları. `npm run dev` yalnızca arayüzü, `npm start` Pages sunucusunu çalıştırır. D1 testi için `npm run build` ardından `npm run preview:d1` ve ikinci terminalde `npm run smoke` kullan.
