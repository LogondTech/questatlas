# QuestAtlas

Türkçe oyun senaryoları için yerel, salt okunur katalog. Web arayüzü ve REST API için yalnızca Node.js gerekir (18+, güncel LTS önerilir).

## Hızlı başlangıç

Windows'ta ZIP dosyasını tamamen çıkarın ve Baslat.cmd dosyasına çift tıklayın. Terminal açık kalmalıdır. Tarayıcı açılmazsa terminaldeki adresi açın.

Tüm platformlarda proje klasöründe `node server.js`, `npm start` veya `npm run dev` çalıştırabilirsiniz. PowerShell komut dosyalarını engellerse `npm.cmd start` kullanın. Terminalde `>>` görünüyorsa Ctrl+C ile yarım komutu iptal edin.

Varsayılan port doluysa terminalde gösterilen yeni adresi kullanın. PORT ile açıkça seçilen port doluysa sunucu hata verir. Ctrl+C ile durdurun.

## MCP ve testler

Proje dizininde aşağıdaki komutları çalıştırın. package-lock.json eksikse npm ci yerine npm install kullanın.

    npm ci
    npm test

http://127.0.0.1:3000 adresinde tür seçin, metin arayın ve karttan Markdown veya JSON indirin. PORT değişkeniyle portu değiştirebilirsiniz. Sunucu sadece yerel bağlantı kabul eder. Kimlik doğrulama yoktur. Özel içerikleri internete açmayın.

## REST

- GET /api/scenarios tüm kayıtları döndürür.
- GET /api/scenarios?q=bilim%20kurgu arama yapar.
- GET /api/scenarios/yanki tek kaydı döndürür. Kimliğe .md veya .json eklemek indirme başlatır.
- Olmayan kayıt 404 döndürür.

## MCP

İstemcinin MCP ayarlarında yolu kendi kurulumunuza göre değiştirin. HTTP sunucusunun çalışması gerekmez.

```json
{"mcpServers":{"questatlas":{"command":"node","args":["/workspace/questatlas/mcp.js"]}}}
```

Örnek istek — search_scenarios ile korku türünü ara (q = korku). İlk kaydın id değerini get_scenario aracına ver. İki sonu karşılaştır ve kullanım koşullarını özetle.

## İçerik

public/catalog.json içinde bir kaydı kopyalayın. Benzersiz bir id (küçük ASCII harfler, sayı ve tire) seçin. minutes dakika cinsinden tahmini süredir. choices içindeki her action bir ending ile eşleşir. Kullanım koşullarını license alanına yazın. Testleri çalıştırıp sunucuyu ve MCP istemcisini yeniden başlatın.

Örnekler özel prototip içindir. Yayın ve ticari lisans henüz belirlenmedi. Üyelik, dışarıdan yükleme ve satış bu sürümde yoktur.

## Cloudflare Pages

Node 24 LTS ile npm ci ve npm run check çalıştırın. npm run cloudflare yerel Pages ortamını açar. Windows başlatıcısı yalnızca Node sunucusunu çalıştırır.

- public/ statik siteyi ve herkese açık katalog verisini içerir. Arama ve indirme tarayıcıda yapılır.
- public/_routes.json yalnız /api/* için Pages Functions çağırır. Bu çağrılar Workers kotasına dahildir. functions/api/[[path]].js ve yerel http.js aynı src/api.js kodunu kullanır.
- MCP yerel stdio sürecidir. Cloudflare üzerinde uzaktan MCP sunucusu kurulmaz.
- Gizli depodan yayınlanan Pages sitesi varsayılan olarak herkese açıktır. Demo lisanslarını gözden geçirin. Gizli içerikleri public içine koymayın.
- Git entegrasyonu için ana dal main, çerçeve None, çıktı public ve derleme komutu npm test. Node sürümünü 24 olarak ayarlayın. Alternatif olarak mevcut questatlas Pages projesine Wrangler ile npm run deploy yayın yapar.

İleride Next.js statik dışa aktarımı seçilirse arayüzü app dizinine taşıyın, mevcut public/index.html dosyasını kaldırın, output ayarını export yapın ve Pages çıktı dizinini out olarak güncelleyin. API katmanı Pages Functions olarak kalabilir. Next.js'in satır içi başlangıç betikleri için CSP ayarını yeniden değerlendirin.
