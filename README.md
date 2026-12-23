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
2. app/ katalog sayfasını derlemede üretir. Arama ve Markdown/JSON indirme tarayıcıda çalışır. public/_routes.json sadece /api/* yollarında Functions çalıştırır.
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

Git entegrasyonunda dal main, proje kökü depo kökü, NODE_VERSION 24, derleme komutu npm run check ve çıktı dizini out olmalıdır. Özel derleme ayarlarını seçin. Next.js sunucu adaptörü gerekmez. scripts/headers.mjs statik HTML içindeki betikler için CSP özetlerini derlemeden sonra üretir. Yalnızca out yayımlanmalıdır.

D1 olmadan da çalışır. D1 kullanmak için Cloudflare hesabında veritabanı oluşturduktan sonra wrangler.jsonc içine gerçek kimlikle şu alanı ekleyin. Önizleme ve üretim verilerini ayrı tutun.

```json
{"d1_databases":[{"binding":"DB","database_name":"questatlas","database_id":"GERCEK_KIMLIK"}]}
```

Yeni üretim veritabanını yayımdan önce hazırlayın. Aşağıdaki komutlar uzak veriyi değiştirir. Mevcut veritabanında önce seed SQL dosyasını inceleyin.

    node scripts/seed.ts
    npx wrangler d1 migrations apply DB --remote
    npx wrangler d1 execute DB --remote --file=dist/seed.sql

Git bağlantısı yerine doğrudan yükleme tercih edilirse npm run deploy mevcut questatlas Pages projesine yayın yapar. GitHub deposunun gizli olması Pages sitesini gizli tutmaz. Örnek senaryolar özel demo koşulları içerir. İnternete açmadan önce kullanım izinlerini doğrulayın.
