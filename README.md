# QuestAtlas

Türkçe oyun senaryoları için Next.js App Router, TypeScript, Cloudflare Pages Functions ve isteğe bağlı D1. Statik dışa aktarım kullanılır. Üretimde Node sunucusu, ücretli bir servis veya KV gerekmez.

## Başlangıç

Node.js 24 LTS kullanın. Depo kökünde aşağıdaki komutları çalıştırın.

    npm ci
    npm start

Yerel Pages sunucusu derleme tamamlandığında http://127.0.0.1:3000 adresinde açılır. Windows'ta Baslat.cmd aynı işlemi yapar. PowerShell betikleri engelliyorsa npm.cmd kullanın. Durdurmak için Ctrl+C tuşlarına basın.

- npm run dev yalnızca Next.js arayüzünü hızlı yenileme ile açar. API için npm start kullanın.
- npm run check testleri, statik derlemeyi, tip kontrolünü ve Functions derlemesini çalıştırır.
- npm run build ardından npm run preview:d1 yerel SQLite veritabanına şemayı ve örnekleri yükler, Pages'i 8789 portunda açar. Ayrı bir terminalden npm run smoke ile katalog, arama, indirme ve önbelleği sınayın. Yerel D1 kimliği yalnızca simülatör içindir.
- npm test ağ veya Cloudflare hesabı gerektirmez.

## Veri akışı

1. public/catalog.json yayımlanacak senaryoların ana kaynağıdır. Yeni kayıt için mevcut yapıyı izleyin. Benzersiz küçük harf, rakam ve tirelerden oluşan bir id, pozitif dakika, en az bir görev, iki seçim ve lisans bilgisi ekleyin. Özel taslak veya sır koymayın.
2. app/ katalog sayfasını derlemede üretir. Arama tarayıcıda yapılır. Senaryo detayları ve Markdown/JSON dosyaları derlemede üretilir. public/_routes.json sadece /api/* yollarında Functions çalıştırır.
3. src/format.ts Türkçe arama kurallarını ve Markdown biçimini paylaşır. src/repository.ts DB bağlantısı varsa yayımlanmış satırları D1'den okur. Bağlantı yoksa paket içindeki kataloğu kullanır. D1 hatasında 503 döner.
4. D1 bağımsız bir editör değildir. Katalog değiştiğinde yeniden derleyin ve D1 kullanıyorsanız seed dosyasını yenileyip uygulayın. Seed aynı id'yi günceller, silinenleri otomatik kaldırmaz. Kaldırılan satırlar için published=0 güncellemesini ayrıca bir SQL göçüyle uygulayın. Yerel MCP dosyadan okur.
5. Functions anonim, parametresiz başarılı GET yanıtlarını Cache API ile veri merkezi başına 300 saniye tutar. Anahtarda URL, veri kaynağı ve varsa Pages commit kimliği vardır. X-QuestAtlas-Cache başlığı HIT, MISS veya BYPASS döner. Aramalar, çerezli veya yetkili istekler ve hatalar saklanmaz. Önbellek D1 okumalarını azaltır. Functions çağrıları kotaya dahildir. D1 araması küçük katalog için tüm yayımlanmış kayıtları okur. Büyümeden önce sayfalama ve indeksli arama ekleyin.

## REST ve MCP

- GET /api/scenarios tüm yayımlanmış kayıtları verir.
- GET /api/scenarios?q=bilim%20kurgu en fazla 160 karakterlik bir arama alır.
- GET /api/scenarios/yanki tek kaydı verir. .md veya .json eki dosya indirir.

Yerel stdio istemci ayarı için dosya yolunu değiştirin. MCP ayrı bir bulut servisi olarak yayımlanmaz.

```json
{"mcpServers":{"questatlas":{"command":"node","args":["/tam/yol/questatlas/mcp.js"]}}}
```

search_scenarios aracına q gönderin. Dönen id ile get_scenario çağırın.

## Cloudflare Pages

Üretim hedefi `https://questatlas.pages.dev`. Otomatik yayını Cloudflare Pages’in GitHub bağlantısı yürütür. **Cloudflare Workers & Pages** uygulamasına yalnızca `LogondTech/questatlas` için izin verin. Pages panelindeki **Import an existing Git repository** seçeneğiyle bu depoyu bağlayın.

| Ayar | Değer |
| --- | --- |
| Project name | questatlas |
| Production branch | main |
| Framework preset | None |
| Build command | npm run check |
| Build output directory | out |
| NODE_VERSION | 24 |

Alternatif olarak bağlantı yetkisi verildikten sonra ilk kurulumu `node scripts/ensure-pages.mjs` ile yapabilirsiniz. Çalıştırma ortamına `CLOUDFLARE_ACCOUNT_ID` ve **Account → Cloudflare Pages → Edit** izinli `CLOUDFLARE_API_TOKEN` değerlerini güvenli biçimde tanımlayın. Komut GitHub kaynaklı bir Pages projesi oluşturur veya mevcut projenin yapılandırmasını doğrular. Her yayın Cloudflare tarafında `main` dalından derlenir. `QUESTATLAS_BASE_URL=https://questatlas.pages.dev npm run smoke` komutu canlı sayfaları ve API'yi kontrol eder.

Kurulumdan sonra Git erişimi ve Cloudflare Pages okuma yetkisi olan bir ortamda aynı iki değişkenle `npm run verify:pages` çalıştırın. Komut `origin/main` bilgisini yeniler, Git bağlantısını denetler ve üretimdeki başarılı dağıtımın tam commit kimliğini karşılaştırır. Eşleşirse canlı sayfaları ve API’yi sınar. Pages projesi oluşturmaz ve ayarları değiştirmez. Yeni bir gönderimin otomatik yayımlandığını doğrulamak için dağıtım tamamlandığında komutu tekrar çalıştırın.

D1 olmadan da çalışır. D1 kullanmak için Cloudflare hesabında veritabanı oluşturduktan sonra wrangler.jsonc içine gerçek kimlikle şu alanı ekleyin. Önizleme ve üretim verilerini ayrı tutun.

```json
{"d1_databases":[{"binding":"DB","database_name":"questatlas","database_id":"GERCEK_KIMLIK"}]}
```

Yeni üretim veritabanını yayımdan önce hazırlayın. Aşağıdaki komutlar uzak veriyi değiştirir. Mevcut veritabanında önce seed SQL dosyasını inceleyin.

    node scripts/seed.ts
    npx wrangler d1 migrations apply DB --remote
    npx wrangler d1 execute DB --remote --file=dist/seed.sql

GitHub deposu gizli kalabilir ve Pages sitesi herkese açık olabilir.

Doğrudan yükleme için npm run deploy komutu, Cloudflare hesabına giriş yapıldığında mevcut questatlas Pages projesine kaynak dizininden yayın yapar. Panelden ZIP yüklemek için npm run package:pages komutunu çalıştırın ve dist/pages klasörünün **içeriğini** ZIP'leyin. Pakette derlenmiş _worker.js ve _routes.json dosyaları bulunur. Bu paketi Direct Upload olarak oluşturulmuş bir Pages projesine yükleyin. Git entegrasyonu kullanıyorsanız derleme çıktısı olarak out seçili kalsın.

Katalogdaki demo senaryolar prototip geliştirme ve AI ile inceleme içindir. Senaryoyu içeren bir oyunun yayını ve ticari kullanım için izin gerekir.

## Hesaplar ve kullanıcı yönetimi

Katalog, statik senaryo detayları ve tarayıcı indirmeleri hesap gerektirmez.
Hesaplar için aynı Pages projesine D1 ve GitHub OAuth bağlayın.

1. GitHub'da bir OAuth App oluşturun. Ana sayfa URL'sini sitenin adresi, callback URL'sini `https://<proje>.pages.dev/api/account/callback` olarak girin. Yerel giriş denemeleri için ayrı bir OAuth App ve `http://127.0.0.1:8789/api/account/callback` kullanın.
2. Cloudflare Pages ortamına `GITHUB_CLIENT_ID` değişkenini ve `GITHUB_CLIENT_SECRET` sırrını ekleyin. Yerelde bu iki değeri Git'in yok saydığı `.dev.vars` dosyasına yazın ve `npm run preview:d1` çalıştırın.
3. `DB` bağlantısını kurun ve `0002_accounts.sql` dahil D1 göçlerini uygulayın. Üretim ortamı için yukarıdaki uzak göç komutunu kullanın.
4. İlk yöneticinin GitHub ile giriş yapmasını sağlayın ve D1 konsolunda hesabın sayısal GitHub kimliğini doğrulayın. İlk rolü şu sorguyla verin. `123456` yerine doğrulanan kimliği yazın.

   ```sql
   UPDATE users SET role = 'admin' WHERE github_id = 123456 AND active = 1;
   ```

İlk giriş üye profili oluşturur. Yönetici kullanıcıları etkinleştirebilir, askıya alabilir veya rollerini değiştirebilir. Askıya alma mevcut oturumları geçersiz kılar. GitHub hesabının kimliği ve kullanıcı adı saklanır. Parolalar, e-posta adresleri ve OAuth erişim belirteçleri QuestAtlas veritabanına yazılmaz. Hesap API'si önbelleğe alınmaz.
