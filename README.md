# QuestAtlas

Türkçe oyun senaryoları için yerel, salt okunur katalog. Node.js 24.2+ ile proje dizininde çalıştırın.

    npm ci
    npm test
    npm start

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

stories.json içinde bir kaydı kopyalayın. Benzersiz bir id (küçük ASCII harfler, sayı ve tire) seçin. minutes dakika cinsinden tahmini süredir. choices içindeki her action bir ending ile eşleşir. Kullanım koşullarını license alanına yazın. Testleri çalıştırıp sunucuyu ve MCP istemcisini yeniden başlatın.

Örnekler özel prototip içindir. Yayın ve ticari lisans henüz belirlenmedi. Üyelik, dışarıdan yükleme ve satış bu sürümde yoktur.
