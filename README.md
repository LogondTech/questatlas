# QuestAtlas

Yedi dilde açık lisanslı oyun senaryoları için Next.js App Router, TypeScript, Cloudflare Pages Functions ve isteğe bağlı D1. Statik dışa aktarım kullanılır. Üretimde Node sunucusu, ücretli bir servis veya KV gerekmez.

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
3. src/format.ts çok dilli arama kurallarını ve Markdown biçimini paylaşır. src/repository.ts DB bağlantısı varsa yayımlanmış satırları D1'den okur. Bağlantı yoksa paket içindeki kataloğu kullanır. D1 hatasında 503 döner.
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

## Açık içerik ve çeviriler

Uygulama kodu [MIT](LICENSE) lisanslıdır. Arşiv fotoğrafları ve simgeler için [görsel kaynaklarına](public/credits.txt) bakın.

Senaryo metinleri, çevirileri ve bunların JSON ile Markdown sürümleri [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) kapsamındadır. QuestAtlas adını ve ilgili hikâyenin adresini belirtin, lisansa bağlantı verin ve değişiklikleri işaretleyin. Ticari kullanım ve uyarlama serbesttir. Bu lisans uygulama koduna, üçüncü taraf kaynaklara veya eski kapak görsellerine uygulanmaz.

Türkçe için `public/catalog.json`, diğer diller için `public/i18n/{en,de,fr,it,es,ar}.json` dosyalarını düzenleyin. Tüm dillerde aynı kimlikleri ve sırayı koruyun. Arayüz metinleri `src/ui.json` ile `app/hesap/labels.json` içindedir. REST ve MCP varsayılan olarak Türkçe sunulur. REST için `/api/scenarios?lang=en`, MCP için `lang` parametresi kullanılır. Desteklenen kodlar tr, en, de, fr, it, es ve ar. Her dilin tam JSON kataloğu ve tekil indirmeleri giriş gerektirmeden sunulur.

Her senaryoda en az beş sahne, ana görevler, bir yan görev ve iki sonuç vardır. Sahne sayısı öyküye göre değişebilir. Aynı öykünün yedi sürümünde de sahne sırasını ve sayısını koruyun. Tarihsel anlatıda `source` alanına birincil kaynak bağlantısı koyun. İki anlatıcı aynı doğrulanmış sonucu farklı açılardan ele alır. Oyun için üretilen soruları gerçek kişilerin sözleri gibi sunmayın. `npm run check` çeviri eşleşmelerini, dil yönünü, canonical ve hreflang bağlantılarını, site haritasını ve indirilen dosyaları sınar. Yayından önce her metinde özne, hitap, ipuçları ve olay sırasını ayrıca okuyun.

### Uzun senaryoların dil incelemesi

Aşağıdaki öykülerde Türkçe, İngilizce, Almanca, Fransızca, İtalyanca, İspanyolca ve Arapça metinler sahne sahne karşılaştırıldı. Her öykünün üç ana görevi, yan görevin sonucu ve iki finali birlikte ele alındı. Kalan 51 öykünün uzun sürümleri ve dil incelemeleri henüz tamamlanmadı. Bağımsız ana dil editörü onayı alınmadı.

| Öykü | İncelemede izlenen ayrıntı |
| --- | --- |
| [Tuvalin arkası · Nisan damgası](https://questatlas.pages.dev/tr/stories/blind-auction/) | Ters fotoğraf, eski gönderi etiketi ve iki tablonun birbirinden ayrılması |
| [Son iniş · Sekizinci kayıt](https://questatlas.pages.dev/tr/stories/last-descent/) | Eksik biniş, güvenli duruş kaydı ve bakım görevlisinin kimliği |
| [Taç kiralık · Eksik tartı](https://questatlas.pages.dev/tr/stories/borrowed-crown/) | Üç çuvalın hesabı, saray değirmeninin izi ve iki farklı yargı kararı |
| [İki fener · Sisteki işaret](https://questatlas.pages.dev/tr/stories/paired-lamps/) | Ortak ışık anı, kalan süre ve her iki finalde işe yarayan kürek işareti |
| [Geçitteki uçurtma · Kırmızı kuyruğun dönüşü](https://questatlas.pages.dev/tr/stories/kite-pass/) | İki güvenli güzergâh, yaralının sırası ve Arda’nın sakladığı dönüş makarası |
| [Veresiye yağmur · Üçüncü makbuz](https://questatlas.pages.dev/tr/stories/water-tax/) | Çakışan tahsisler, nehrin eski ölçüm krokisi ve ilk suyun kaydı |
| [Kül kütüphanesi · Son baskının adresi](https://questatlas.pages.dev/tr/stories/ash-library/) | İhsan’ın adresi, filigrandaki arka merdiven ve arşivin ilk sayfaları |
| [Boş yatak · Dokuzuncu saat](https://questatlas.pages.dev/tr/stories/sleep-cars/) | İki bilet, Mina’nın dönüş adresi ve fazla uyku saatinin açtığı eski peron |
| [İstanbul · 3–3’ten sonraki penaltı](https://questatlas.pages.dev/tr/stories/istanbul-final/) | İkinci yarıdaki üç gol, Alonso’nun dönen topu ve Dudek’in son kurtarışı |
| [Seul · 59,70 kilodan 342,5 kiloya](https://questatlas.pages.dev/tr/stories/seoul-weightlifting/) | Temsil izni, 60 kilo sıkleti ve iki kaldırıştan hesaplanan dünya rekoru |
| [Kinşasa · Sabah dördün yayını](https://questatlas.pages.dev/tr/stories/kinshasa-fight/) | Erteleme, iki kıtanın yayın saatleri ve sekizinci raunttaki resmî sonuç |
| [Lake Placid · Tabelada kalan maç](https://questatlas.pages.dev/tr/stories/lake-placid/) | 4–3’lük maç skoru, Finlandiya galibiyeti ve madalya turunun puanları |
| [Roma · Son değişimden sonraki fark](https://questatlas.pages.dev/tr/stories/wilma-rudolph/) | 44,4 saniyelik eleme rekoru, son değişimdeki fark ve Clarksville kutlaması |
| [Boston · 261’den önce ve sonra](https://questatlas.pages.dev/tr/stories/boston-261/) | Gibb’in 1966 bitişi, Switzer’ın numarası ve 1972 kadınlar kategorisi |
| [Roma · Meşalelerin arasındaki son fark](https://questatlas.pages.dev/tr/stories/rome-marathon/) | Porta Capena’daki hızlanma, Konstantin Takı’ndaki bitiş ve Tokyo karşılaştırması |
| [Montréal · Tabelanın ilk tam puanı](https://questatlas.pages.dev/tr/stories/perfect-ten/) | Takımın zorunlu serisindeki 10,00, tabeladaki 1.00 ve yedi tam puanın yarış kayıtları |
| [Oxford · Son tura kalan saniyeler](https://questatlas.pages.dev/tr/stories/four-minute-mile/) | Brasher ve Chataway’in tempo paylaşımı, 3 dakika 59,4 saniye ve Landy’nin sonraki rekoru |
| [Berlin · Dört altının dört kaydı](https://questatlas.pages.dev/tr/stories/jesse-owens/) | Uzun atlama serisi, 200 metre virajı ve 39,8 saniyelik bayrak takımının koşu sırası |
| [Utah · Son raydan önce](https://questatlas.pages.dev/tr/stories/transcontinental-railroad/) | Summit Tüneli, Çinli işçilerin 1867 grevi ve Promontory birleşmesi |
| [Wright kardeşler · İlk kare, dört uçuş](https://questatlas.pages.dev/tr/stories/wright-flight/) | 14 Aralık denemesi, Daniels’ın fotoğrafı ve 12 ile 59 saniyelik uçuş kayıtları |
| [Güney Afrika · Pusulanın son satırı](https://questatlas.pages.dev/tr/stories/south-africa-election/) | Inkatha etiketi, il ve ülke pusulaları ve cumhurbaşkanının Meclis’te seçilmesi |
| [Panama Kanalı · Göl seviyesine çıkan gemi](https://questatlas.pages.dev/tr/stories/panama-canal/) | Ancon’un geçişi, Gatún Gölü ve eski Chagres yerleşimleri |
| [Haiti · İki baskı, bir ilan](https://questatlas.pages.dev/tr/stories/haitian-revolution/) | Gonaïves’teki ilan, Jamaika üzerinden taşınan kitapçık ve duvar baskısı |
| [23 Nisan · İlk tutanağın iki sayfası](https://questatlas.pages.dev/tr/stories/first-assembly/) | Şerif Bey’in açılış görevi, 24 Nisan seçimi ve iki ayrı temsil yolu |
| [Montgomery · Sabah vardiyası](https://questatlas.pages.dev/tr/stories/montgomery-boycott/) | Araç paylaşımı, Browder v. Gayle davası ve kararın otobüslere ulaşması |
| [Yeni Zelanda · İmzadan ilk oya](https://questatlas.pages.dev/tr/stories/new-zealand-vote/) | Dilekçe rulosu, seçmen kaydı ve Māori seçim çevrelerinin ayrı sandık günü |
| [Berlin Duvarı · Bornholmer Straße’de o gece](https://questatlas.pages.dev/tr/stories/berlin-wall/) | 19.05 ajans haberi, 22.42 bülteni ve 23.30 civarında başlayan geçiş |
| [Dandi · Bir avuç tuzun ardından](https://questatlas.pages.dev/tr/stories/salt-march/) | Sabarmati’den Dandi’ye 1930 yürüyüşü ve 1931 anlaşmasındaki sınırlı tuz izni |
| [III. Richard · Otoparktan kilise planına](https://questatlas.pages.dev/tr/stories/richard-iii/) | Grey Friars haritaları, koro bölümü ve anne ile baba hattı karşılaştırmalarının farklı sonuçları |
| [Mary Rose · Vinçten sonra](https://questatlas.pages.dev/tr/stories/mary-rose/) | Su altı ızgarası, 1982 kaldırması ve 2016’ya uzanan ahşap koruma çalışması |
| [Toprak askerler · Kil, kum ve renk](https://questatlas.pages.dev/tr/stories/terracotta-army/) | Lintong’daki kuyu, boyayı taşıyan lake ve heykel kiliyle döşeme tuğlasının karşılaştırılması |
| [Ötzi · Geçitten gelen bakır](https://questatlas.pages.dev/tr/stories/ice-man/) | 1991 kurtarma ve sınır ölçümü kayıtları ile Güney Toskana’ya uzanan bakır bulgusu |
| [Pompeii · Külün sakladığı boşluk](https://questatlas.pages.dev/tr/stories/pompeii-casts/) | Fiorelli’nin 1863 dökümleri ve Altın Bilezikli Ev’deki 51 ile 52 numaralı buluntular |
| [Antikythera · İbrenin döndüğü saat](https://questatlas.pages.dev/tr/stories/antikythera-mechanism/) | 1902’deki diş gözlemi, 82 parçanın envanteri ve Saros saati düzeltmesi |
| [Sutton Hoo · Kumun tuttuğu biçim](https://questatlas.pages.dev/tr/stories/sutton-hoo/) | Kumdaki perçin sıraları, Lack–Wagstaff albümleri ve miğferin iki birleştirmesi |
| [Lascaux · Işığın değdiği duvar](https://questatlas.pages.dev/tr/stories/lascaux-cave/) | 1940’taki keşif güzergâhı, mağaranın kopyaları ve üç yüzey durumunun karşılaştırılması |
| [Tutankhamun · 21 numaralı sandık](https://questatlas.pages.dev/tr/stories/tutankhamun/) | İlk çıkarılan sandığın kaydı, boncuk sıraları ve 21d numaralı giysinin koruma notu |
| [Rosetta Taşı · Eksik satırın peşinde](https://questatlas.pages.dev/tr/stories/rosetta-stone/) | Memfis kararı, üç yazı ve Champollion’un Philae kartuşundaki aslan karşılaştırması |
| [Halifax · Telgraftan sonra](https://questatlas.pages.dev/tr/stories/halifax-explosion/) | Kuzeyde kesilen demiryolu, Clara MacIntosh’un ziyaret defteri ve Dwyer Evi’nin geçici bakımı |
| [Boston’da melas seli](https://questatlas.pages.dev/tr/stories/boston-molasses-flood/) | Clougherty ailesi, yerinden kayan 31 numaralı itfaiye binası ve 11’den 21’e güncellenen kayıp sayısı |
| [Lizbon · Sarsıntıdan sonra](https://questatlas.pages.dev/tr/stories/lisbon-earthquake/) | Charles Davy’nin kendi gözlemleri, kaptanlardan duydukları ve Santo Estêvão’daki 297 geçici barınak |
| [Büyük Londra Yangını](https://questatlas.pages.dev/tr/stories/great-fire-of-london/) | Tahliyedeki eşya kayıtları, yangın boşluklarındaki moloz ve yeniden inşa sınırları |
| [Tham Luang · Mağarada mahsur](https://questatlas.pages.dev/tr/stories/thailand-cave-rescue/) | Yüzeydeki suyun yönü, üç günlük tahliye ve dalgıçların ayrı dönüş kaydı |
| [Hudson Nehri’ne iniş](https://questatlas.pages.dev/tr/stories/hudson-landing/) | Otuz beş saniyelik simülasyon denemesi, iki ön sal ve feribotların varış kaydı |
| [Şili · Yer altında 69 gün](https://questatlas.pages.dev/tr/stories/chile-mine-rescue/) | İki ilk not, Plan B’nin üç sondaj çapı ve tahliyedeki son sayım |
| [571 sefer sayılı uçuş · And Dağları’nı aşmak](https://questatlas.pages.dev/tr/stories/andes-flight-571/) | Ortak tulum, nehirden aktarılan yardım notu ve enkazı bulmak için kullanılan işaretler |
| [Endurance · Buzda kalanlar](https://questatlas.pages.dev/tr/stories/endurance-expedition/) | James Caird’in rotası, sığınaktaki erime suyu ve Yelcho’nun yirmi iki kişilik tahliyesi |
| [Titanic · Carpathia’nın rotası](https://questatlas.pages.dev/tr/stories/titanic-rescue/) | 2 numaralı filikanın yeşil ışığı, bordadaki kurtarma ve New York’a ulaşan isimler |
| [DART · Bir asteroidi yörüngesinde sarsmak](https://questatlas.pages.dev/tr/stories/dart-impact/) | Örtülme zamanları, Goldstone’un ilk yankısı ve üç ayrı belirsizlik aralığı |
| [Philae · Kuyruklu yıldızın gölgesinde](https://questatlas.pages.dev/tr/stories/philae-landing/) | İlk temasın iki saati, Abydos’un gölgesi ve son bağlantının enerji hesabı |
| [Cassini’nin son dalışı](https://questatlas.pages.dev/tr/stories/cassini-finale/) | İki Titan geçişi, 22 yörünge, son fotoğraf ve Canberra’daki sinyal kaydı |
| [Hubble’a gözlük](https://questatlas.pages.dev/tr/stories/hubble-repair/) | Beş uzay yürüyüşü, WFPC2 ve COSTAR’ın ayrı ışık yolları ve M100 karşılaştırması |
| [Mars’ta ilk tekerlek izleri](https://questatlas.pages.dev/tr/stories/mars-pathfinder/) | Üç Mars gününün görüntüleri, hava yastığı olukları ve Barnacle Bill ölçümü |
| [Voyager 2 · Neptün’den son dönüş](https://questatlas.pages.dev/tr/stories/voyager-2/) | Beş saat arayla iki geçiş, görüntülerin alım saati ve sekiz saatlik komut döngüsü |
| [Apollo 11 · Kayaların ötesi](https://questatlas.pages.dev/tr/stories/apollo-11/) | 1201 ve 1202, 400 fitteki iki hız, dokuz saniye ve Collins’in yörünge çizgisi |
| [Tereşkova ile 48 tur](https://questatlas.pages.dev/tr/stories/vostok-6/) | Yaklaşık beş kilometrelik geçiş, iki pilotun görsel raporları ve kabindeki film çalışması |
| [Gagarin’in iki paraşütü](https://questatlas.pages.dev/tr/stories/yuri-gagarin/) | Kapak göstergesi, donanım bölümünün ayrılması ve pilotla kapsül için tutulan iki iniş kaydı |
| [Sputnik 1 · İkinci sinyal](https://questatlas.pages.dev/tr/stories/sputnik-1/) | 1957 tarihli duyuru, 96,17 dakikalık yörünge periyodu ve 26 Ekim ile 4 Ocak arasındaki ayrım |
| [Kırmızı iplik](https://questatlas.pages.dev/tr/stories/red-thread/) | Çift hasta kaydı, dört ve altı saniyelik iki ışık, Ela’nın eli ve robotun gölgesi |
| [Çan dalgıcı](https://questatlas.pages.dev/tr/stories/bell-diver/) | Dört dalgıçla üç çıkışın karşılaştırılması, 08.15’e dönen saat ve vitrindeki yansıma |
| [Balina yolu](https://questatlas.pages.dev/tr/stories/whale-road/) | Kırk saniyelik yayın döngüsü, eski kıyının koordinatları ve şamandıra dizisindeki boşluk |
| [Mavinin dört saniyesi](https://questatlas.pages.dev/tr/stories/blue-hour/) | Dört karenin çekim aralığı, cam döşemenin altındaki sıra ve Mina’nın iki farklı sınıf fotoğrafı yorumu |
| [Tuz korosu](https://questatlas.pages.dev/tr/stories/salt-choir/) | Yoklamadaki on iki ses, altı tuz öbeği, kafes kapasitesi ve yedinci sandalyedeki baret |
| [Son bilet](https://questatlas.pages.dev/tr/stories/night-tram/) | Para sayacının dört turdaki artışı, farklı yaşlardaki vatmanlar ve delgecin bıraktığı izler |
| [Altıncı negatif](https://questatlas.pages.dev/tr/stories/negative-six/) | İki saatin farkı, ışık alan üç kare, metal maşa ve ters yansımadaki çağrı adı |
| [Keten perde](https://questatlas.pages.dev/tr/stories/linen-screen/) | Yamalı sol dirseğin yönü, iki farklı dönüş ve eski karelerle ailece çekilen yeni fotoğrafın ayrımı |
| [Adanın son unu](https://questatlas.pages.dev/tr/stories/island-reserve/) | Altı günlük stoktan sekiz günlük karışıma geçişi, kırk keseyi ve tayfaların önceden ayrılan dört ekmeğini iki finalde de denetledim. |
| [Yosundan mektuplar](https://questatlas.pages.dev/tr/stories/moss-letter/) | Örtülü su yolunu, iki renkteki ipleri ve kartın yönünü gösteren üç ilmeği her dilde arazideki karşılıklarıyla eşleştirdim. |
| [Hava günlüğü](https://questatlas.pages.dev/tr/stories/weather-book/) | Sağ sütundaki özel notları, canlı telefon bağlantısını ve on bir saniyenin iki farklı finaldeki karşılığını gözden geçirdim. |
| [Bir oyun, iki topluluk](https://questatlas.pages.dev/tr/stories/two-casts/) | Tiyatro terimlerini, çanın iki ayrı kullanımını ve kasketli işçinin giriş işaretini her dilde karşılaştırdım. |
| [Kuyunun dibindeki yıldızlar](https://questatlas.pages.dev/tr/stories/star-well/) | İki derinlikte dört ve altı santimlik aralık, yedinci ayna ve baharda kullanılan sabit çentik |
| [Kayısı çekirdekleri](https://questatlas.pages.dev/tr/stories/apricot-stones/) | Ortak döşeme taşı, imzalanan iki pusula, taşınma günü ve çeşmeye iki kapıdan erişim |
| [Sera anlaşması](https://questatlas.pages.dev/tr/stories/garden-pact/) | Dört haftalık nöbet planı, 16 ziyaret, 12 domates fidesi ve tarihli sulama kartları |
| [Meydanın altındaki liman](https://questatlas.pages.dev/tr/stories/harbour-below/) | İki tezgâh sesi, Seher ve Seher II, halat oyukları, sepet başına ücret ve seramik kayıtlar |
| [Bir cep dolusu bozuk para](https://questatlas.pages.dev/tr/stories/small-change/) | 06.15 seferi, 06.45 buluşması, 27 fidanın yeni yerleri ve yeşil kalemle uzatılan hat |
| [Dar rıhtım](https://questatlas.pages.dev/tr/stories/narrow-quay/) | 120 çuval, 20 dakikalık geçiş, yarı yükle 17.45 sınırı ve geminin su çekimi |
| [Turuncu yol](https://questatlas.pages.dev/tr/stories/lichen-road/) | Sabit baca, bir haftada 1,40 metre kayan ölçüm çubuğu, kırık liken halkası ve kartpostalın tarihi |
| [Odadaki son ses](https://questatlas.pages.dev/tr/stories/last-dub/) | Masa altındaki ikinci mikrofon, Necla’nın terlikleri, on bir saniyelik ses boşluğu ve jenerik |
| [Rüzgârdan payımıza düşen](https://questatlas.pages.dev/tr/stories/shared-wind/) | 18.00–19.00 arasında soğutma, üç makaranın süreleri ve son yirmi dakikaya ayrılan akü |
| [Gölün altındaki nehir](https://questatlas.pages.dev/tr/stories/cold-current/) | Sedir talaşı, buz mahzeninin oluğu, eksik sekizinci kanat ve üç kışın imzası |
| [Gömleklerdeki adresler](https://questatlas.pages.dev/tr/stories/laundry-list/) | 6 ve 13 Haziran 1996 perşembeleri, teslim ve iade adresleri, kulpu kırılan fincan |
| [Tavanda açan çiçekler](https://questatlas.pages.dev/tr/stories/ceiling-garden/) | Güvenin üç gölgesi, açıölçerin izi ve kış ışığını yansıtan ikinci yüzey |
| [Son ahşap at](https://questatlas.pages.dev/tr/stories/chess-factory/) | Eksik renklerin eşleştirilmesi, iki kırık at sonrası takım sayısı ve turnuva şartları |
| [Silinen kıyı çizgisi](https://questatlas.pages.dev/tr/stories/sand-ink/) | Haritadaki delikler, direklerin aralığı ve yağmurdan sonra kızakların geçtiği zemin |
| [İskele için beş oy](https://questatlas.pages.dev/tr/stories/coalition-pier/) | Dokuz üyenin iki farklı çoğunluğu, yük boşaltma süresi, hasta ve işçi seferleri |
| [Kalecinin sandalyesi](https://questatlas.pages.dev/tr/stories/one-chair/) | İki eski fotoğraftaki eller ve üç kuşağı bir araya getiren yansıma |
| [Kayalıkların şarkısı](https://questatlas.pages.dev/tr/stories/singing-chalk/) | Gelgit ile tren saatleri, iki mikrofon ve kaşıkla iletilen işaret |
| [İki yaka](https://questatlas.pages.dev/tr/stories/harvest-banks/) | Üç sabah için iş bölümü, yirmi dört çuval tohumluk ve otuz sepet armudun iki plandaki dağılımı |
| [Bulutların üstündeki orman](https://questatlas.pages.dev/tr/stories/cloud-forest/) | Ortak kökten çıkan gövdeler, sis ağı, ölçüm yapılmayan gün ile sıfır değerinin farkı |
| [Üçüncü renk](https://questatlas.pages.dev/tr/stories/third-colour/) | İki binanın oyları, dizgiden çıkarılan sözcük ve ikili tarama işaretleri |
| [Kayıp ünlüler](https://questatlas.pages.dev/tr/stories/lost-vowels/) | Türkçedeki “gel” ve “gül” ayrımı, bavul ve konser biletleri |
| [Pazar tabakları](https://questatlas.pages.dev/tr/stories/sunday-plates/) | On ikinci dersin saati, tabağın arkasındaki çizgiler ve kaşığın sırda bıraktığı iz |
| [Yüzen bahçe](https://questatlas.pages.dev/tr/stories/orchard-sea/) | Akıntı, çıkrık ve elmanın yerel adındaki ilk harf |
| [Ekmeğin yolu](https://questatlas.pages.dev/tr/stories/bread-route/) | İki teslim planında elli dakikalık yol ve her yükleme ile boşaltma için beşer dakika |
| [Dikiş payı](https://questatlas.pages.dev/tr/stories/hemline/) | Manşetin iki yüzündeki el yazıları, makbuz ve süpürgedeki harfler |
| [Badana](https://questatlas.pages.dev/tr/stories/lime-room/) | Fazladan makbuzdaki adres, ters tarih ve sol eldeki iz |
| [Yankı İstasyonu](https://questatlas.pages.dev/tr/stories/echo-station/) | Üç kaydın süresi, son vuruş ve kapsüldeki tek bağlantı |
| [Sis Nöbeti](https://questatlas.pages.dev/tr/stories/fog-watch/) | Kırkıncı bardak, çanın ipi ve kapının iki yanındaki ayak izleri |
| [Kum Saati Bahçesi](https://questatlas.pages.dev/tr/stories/hourglass-garden/) | Sulama suyu ile kuyudaki tuzlu suyun farklı işlevleri |
| [Apollo 13](https://questatlas.pages.dev/tr/stories/apollo-13/) | NASA kayıtlarına göre oksijen kaybı, seyir kontrolü, filtre ve modüllerin ayrılma sırası |

### Editoryal kaynaklar

Uzay, hayatta kalma, arkeoloji, tarih ve spor için eklenen 50 anlatının kaynakları her kaydın `source` alanındadır. İncelemesi bekleyen tarihsel kayıtların kaynakları çoğunlukla İngilizce Vikipedi maddeleridir. Bu kayıtların birincil kaynak taraması ve çeviri incelemesi sürüyor. İlk çeviri taslaklarında Google Translate kullanıldı. Dakikalar tartışmalı oyun oturumları için tahmindir.

Gizlilik ve çerez sayfaları geliştirme aşamasındaki uygulamayı açıklar. İşletmeci, özel başvuru kanalı ve hedef ülkelerin bildirim gereklilikleri ayrıca doğrulanmalıdır.


- Sputnik 1 için NASA arşivindeki [5 Ekim 1957 tarihli TASS duyurusu](https://www.nasa.gov/wp-content/uploads/static/history/sputnik/14.html), Asif A. Siddiqi’nin [yörünge hesabını aktaran çalışması](https://www.nasa.gov/wp-content/uploads/static/history/sputnik/siddiqi.html) ve [NASA’nın pil ve yeniden giriş kronolojisi](https://www.nasa.gov/history/65-years-ago-sputnik-ushers-in-the-space-age/) karşılaştırıldı. Radyo dinleyicisi ile oyundaki gözlem notları canlandırmadır.
- Vostok 1 için Gagarin’in uçuş sonrası anlatımını aktaran NASA yayını [Challenge to Apollo, s. 277–281](https://www.nasa.gov/wp-content/uploads/static/history/SP-4408pt1.pdf#page=295) ve [ESA görev kronolojisi](https://www.esa.int/About_Us/ESA_history/50_years_of_humans_in_space/The_flight_of_Vostok_1) karşılaştırıldı. Oyundaki iniş notları canlandırmadır.
- Vostok 6 için [Challenge to Apollo, s. 369–372](https://www.nasa.gov/wp-content/uploads/static/history/SP-4408pt1.pdf#page=387) içindeki iki aracın yakın geçişi ve Tereşkova’nın uçuş sonrası gözlem raporu kullanıldı. Sergi düzeni ve oyun kayıtları canlandırmadır.
- Apollo 11 için [NASA iniş telsiz dökümü](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11.landing.html), [Ay’dan kalkış kaydı](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11.launch.html) ve [görev özeti](https://www.nasa.gov/mission/apollo-11/) kullanıldı. Oyundaki son dokuz saniye iki telsiz çağrısı arasındaki farktır.
- Voyager 2 için [NASA uçuş kronolojisi](https://www.nasa.gov/history/30-years-ago-voyager-2-explores-neptune/) ve [NASA/JPL Triton görüntüsü](https://science.nasa.gov/photojournal/triton/) kullanıldı. Oyun hesabında sinyalin bir yönde yaklaşık dört saat sürdüğü ve görüntünün çekilir çekilmez yollandığı varsayılır.
- Hubble için [NASA STS-61 görev özeti](https://www.nasa.gov/mission/sts-61/) ve [M100 karşılaştırmasının ilk yayını](https://science.nasa.gov/missions/hubble/picture-perfect-hubbles-new-improved-optics-probe-the-core-of-a-distant-galaxy/) kullanıldı. Sergi çizimleri, kameranın kendi düzeltmesini ve COSTAR’ın üç ayrı ışık yolunu gösteren oyun görevleridir.
- Pathfinder için [NASA görev kaydı](https://science.nasa.gov/mission/mars-pathfinder/), [kapalı rampa](https://science.nasa.gov/photojournal/airbags-and-sojourner-rover/), [hava yastıklarının oluşturduğu oluklar](https://science.nasa.gov/photojournal/lander-airbags-and-martian-terrain/), [açık arka rampa](https://science.nasa.gov/photojournal/pathfinder-rear-ramp/) ve [gezicinin tekerlek izleri](https://science.nasa.gov/photojournal/rover-tracks/) karşılaştırıldı.
- Cassini’nin son dalışı için [NASA görev özeti](https://science.nasa.gov/mission/cassini/grand-finale/overview/), [12 Eylül Titan geçişi](https://www.jpl.nasa.gov/news/cassini-makes-its-goodbye-kiss-flyby-of-titan/), [son fotoğraf](https://science.nasa.gov/photojournal/impact-site-cassinis-final-image/), [Canberra alım kaydı](https://www.nasa.gov/news-release/nasas-cassini-spacecraft-ends-its-historic-exploration-of-saturn/) ve [halka kütlesi ölçümü](https://www.jpl.nasa.gov/news/nasas-cassini-data-show-saturns-rings-relatively-new/) kullanıldı.
- Philae için [ESA iniş kaydı](https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Touchdown!_Rosetta_s_Philae_probe_lands_on_comet), [ilk sıçramanın görüntü dizisi](https://science.nasa.gov/photojournal/rosetta-lander-captured-beforeafter-bounce/), [CIVA panoraması](https://science.nasa.gov/photojournal/first-panoramic-view-from-comet-lander/), [uykudan sonra ilk bağlantı](https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Rosetta_s_lander_Philae_wakes_up_from_hibernation) ve [Abydos fotoğrafı](https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Philae_found) kullanıldı. Beş birimlik enerji hesabı oyuna aittir.
- DART için [NASA’nın ilk açıklaması](https://www.nasa.gov/news-release/nasa-confirms-dart-mission-impact-changed-asteroids-motion-in-space/), [33 dakikalık sonucu veren çalışma](https://europepmc.org/articles/PMC10115635) ve [Hubble’ın saçılan malzeme gözlemleri](https://science.nasa.gov/missions/hubble/hubble-captures-movie-of-dart-asteroid-impact-debris/) kullanıldı. Oyundaki A ve B saatleri, gerçek gözlem tablosundan alınmış saatler yerine ilk ölçümü açıklayan alıştırma verisidir.
- Titanic kurtarması için [1912 İngiliz soruşturma raporunun Carpathia bölümü](https://www.gutenberg.org/ebooks/39415), [Lawrence Beesley’nin V ve VII. bölümlerdeki tanıklığı](https://www.gutenberg.org/ebooks/6675) ve [ABD Ulusal Arşivlerindeki varış kaydı ile Senato ifadeleri özeti](https://www.archives.gov/publications/prologue/2012/spring/titanic.html) kullanıldı. İlk filikanın saati İngiliz raporundan, listelerle ilgili ayrıntılar Beesley’nin tanıklığından gelir.
- Endurance için [Ernest Shackleton’ın 1919 sefer anlatısı South](https://www.gutenberg.org/ebooks/5199) kullanıldı. IX–XI. bölümler James Caird, Güney Georgia ve Yelcho seferlerini, XII. bölüm ters teknelerin altındaki sığınağı ve erime suyuna açılan kanalı anlatır.
- Uçuş 571 için [Fernando Parrado’nun tanıklığı](https://www.theguardian.com/world/2023/dec/04/nando-parrado-andes-plane-crash-1972-rugby-team), [kendi sitesindeki sefer özeti](https://www.parrado.com/about/) ve [El País’in uçuş bilgileri](https://elpais.com/cultura/2021-11-29/juan-antonio-bayona-rodara-la-tragedia-del-accidente-aereo-de-los-andes-en-1972-para-netflix.html) karşılaştırıldı. Oyuncunun hazırladığı mesaj ve harita kurgusal görevlerdir.
- San José için [sondaj ekibinin Plan B kaydı](https://centerrock.com/company/job-stories/chilean-mine-rescue/), [22 Ağustos’ta yüzeye çıkan iki not](https://edition.cnn.com/2010/WORLD/americas/08/22/chile.miners/index.html) ve [13 Ekim tahliyesinin çağdaş kaydı](https://edition.cnn.com/2010/WORLD/americas/10/13/chile.miners.rescue/index.html) kullanıldı. Çaplar sondaj ekibinin inç cinsinden verdiği ölçülerin yaklaşık metrik karşılıklarıdır.
- Uçuş 1549 için [NTSB AAR-10/03 raporu](https://web.archive.org/web/20221231090703id_/https://www.ntsb.gov/investigations/AccidentReports/Reports/AAR1003.pdf) kullanıldı. Kabin olayları 1.15.5, feribotlar 1.15.6 ve 2.9, pist denemeleri 1.16.3 bölümlerinden doğrulandı. Otuz beş saniyelik gecikme yalnızca bir LaGuardia denemesine uygulandı.
- Tham Luang için [BCRC’nin arama ve tahliye kayıtları](https://www.caverescue.org.uk/news-and-events/thailand-rescue/), [Tayland makamlarının 8 Temmuz açıklaması](https://www.caverescue.org.uk/key-phase-of-the-rescue-operation-to-bring-the-boys-out-of-tham-luang-nang-non-cave-begins/) ve [10 Temmuz kapanış kaydı](https://www.caverescue.org.uk/a-tense-but-joyful-outcome-for-the-cave-rescue-at-tham-luang-nang-non-cave/) kullanıldı. İki yoklama oyunun canlandırma görevleridir.
- Büyük Londra Yangını için [The London Gazette’in 85. sayısı](https://www.thegazette.co.uk/London/issue/85/page/1), [Samuel Pepys’in eylül günlüğü](https://www.gutenberg.org/ebooks/4200), [John Evelyn’in St Paul ve St Faith’s kaydı](https://www.gutenberg.org/ebooks/42081) ve [yeniden inşa yasası](https://www.legislation.gov.uk/aep/Cha2/18-19/8/enacted) kullanıldı. Parsel kayıtları, yangın hasarıyla yıkım ve sokak düzenlemesini ayıran oyun görevleridir.
- İstanbul finali senaryosu için [UEFA maç kaydı](https://www.uefa.com/uefachampionsleague/match/80813--milan-vs-liverpool/), [BBC’nin 2005 maç raporu](http://news.bbc.co.uk/sport2/hi/football/europe/4573159.stm) ve IFAB’ın [penaltı](https://www.theifab.com/laws/latest/the-penalty-kick/) ile [seri penaltılar](https://www.theifab.com/laws/latest/determining-the-outcome-of-a-match/) kuralları kullanıldı.
- Naim Süleymanoğlu senaryosu için [Seul 60 kilo yarışının sonuç ve tartı kaydı](https://www.olympedia.org/results/29906) ile [temsil değişikliği ve üç Olimpiyat altınına ilişkin biyografi](https://www.britannica.com/biography/Naim-Suleymanoglu) kullanıldı.
- Kinşasa senaryosu için [şampiyonluk maçının programı ve sonucu](https://www.britannica.com/event/Rumble-in-the-Jungle), [1971 Yüksek Mahkeme kararı](https://supreme.justia.com/cases/federal/us/403/698/) ve [Zaire ’74 festivalinin yapım kaydı](https://www.sonyclassics.com/soulpower/_pdf/soulpower_presskit.pdf) kullanıldı.
- Lake Placid senaryosu için [1980 madalya grubu](https://www.olympedia.org/results/20476), [22 Şubat maç tutanağı](https://www.olympedia.org/results/20478), [Finlandiya maçı tutanağı](https://www.olympedia.org/results/20480) ve [müzedeki skor tabelası kaydı](https://usopm.org/miracle-on-ice/) kullanıldı.
- Wilma Rudolph senaryosu için [Roma 100 metre sonuçları](https://www.olympedia.org/results/59952), [200 metre sonuçları](https://www.olympedia.org/results/59970), [bayrak yarışı sonuçları](https://www.olympedia.org/results/60001) ve [Clarksville dönüşüne ilişkin Ulusal Kadın Tarihi Müzesi biyografisi](https://www.womenshistory.org/education-resources/biographies/wilma-rudolph) kullanıldı.
- Boston senaryosu için [Boston Atletizm Birliği’nin 1966, 1967, 1972 ve 2017 kayıtları](https://www.baa.org/races/boston-marathon/history) ve [Kathrine Switzer biyografisi](https://www.britannica.com/biography/Kathrine-Switzer) kullanıldı.
- Abebe Bikila senaryosu için [1960 Roma maratonunun parkur ve sonuç kaydı](https://www.olympedia.org/results/59715), [1964 Tokyo maratonunun sonuç kaydı](https://www.olympedia.org/results/60161) ve [Bikila biyografisi](https://www.britannica.com/biography/Abebe-Bikila) kullanıldı.
- Montréal senaryosu için [bireysel genel yarışma ve tabela kaydı](https://www.olympedia.org/results/70431), [asimetrik paralel puan dökümü](https://www.olympedia.org/results/70451), [denge aleti finali](https://www.olympedia.org/results/70453) ve [Comăneci biyografisi](https://www.britannica.com/biography/Nadia-Comaneci) kullanıldı.
- Oxford mil yarışı için [Roger Bannister’ın koşu, hava ve tempo üzerine söyleşisi](https://achievement.org/achiever/sir-roger-bannister-2/) ve [3 dakika 59,4 saniyelik dereceye ilişkin biyografi](https://www.britannica.com/biography/Roger-Bannister) kullanıldı.
- Jesse Owens senaryosu için [Ohio State Üniversitesi 1936 sergi kaydı](https://library.osu.edu/1936-olympics), [uzun atlama denemeleri](https://www.olympedia.org/results/58318), [bayrak yarışı kadrosu ve sonuçları](https://www.olympedia.org/results/58263) ve [Holokost Anı Müzesi’nin Nazi Olimpiyatları incelemesi](https://encyclopedia.ushmm.org/content/en/article/the-nazi-olympics-berlin-1936) kullanıldı.
- Utah senaryosu için [1862 demiryolu yasasının metni](https://www.archives.gov/milestone-documents/pacific-railway-act), [Stanford’un Çinli demiryolu işçileri araştırması](https://web.stanford.edu/group/chineserailroad/cgi-bin/website/faqs/) ve [Promontory’deki tören çivilerine ilişkin park kaydı](https://www.nps.gov/gosp/learn/historyculture/four-special-spikes.htm) kullanıldı.
- Wright kardeşler senaryosu için [ilk uçuşlara ilişkin Ulusal Park Servisi kronolojisi](https://www.nps.gov/wrbr/learn/historyculture/thefirstflight.htm) ve [Flyer’ın geliştirilmesi ve korunmasına ilişkin Smithsonian envanteri](https://airandspace.si.edu/collection-objects/wright-flyer-1903/nasm_A19610048000) kullanıldı.
- Güney Afrika senaryosu için [Parlamentolar Arası Birlik’in 1994 seçim dökümü](http://archive.ipu.org/parline-e/reports/arc/2291_94.htm), [19 Nisan anlaşması ve pusula etiketlerine ilişkin dönemin haberi](https://www.washingtonpost.com/archive/politics/1994/04/20/buthelezi-ends-boycott-of-s-african-vote/ec9c8d56-5eb9-4a35-8f50-03fcb595e731/) ve [Özgürlük Günü kaydı](https://www.gov.za/freedomday2024) kullanıldı.
- Panama senaryosu için [kanalın çalışma biçimi](https://pancanal.com/en/history-of-the-panama-canal/), [inşaat ve yerleşimlerin taşınması](https://pancanal.com/en/american-canal-construction/), [iş gücü kayıtları](https://pancanal.com/en/work-force/), [havuzların yapım kronolojisi](https://pancanal.com/en/design-of-the-locks/) ve [kanalın devrine giden antlaşmalar](https://history.state.gov/milestones/1977-1980/panama-canal) kullanıldı.
- Haiti senaryosu için [1791–1804 dönemine ilişkin ABD Dışişleri tarihçiliği](https://history.state.gov/milestones/1784-1800/haitian-rev) ve tarihçi Julia Gaffield’ın [Gonaïves ilanı ile iki baskısına ilişkin arşiv incelemesi](https://haitidoi.com/doi/finding-the-declaration/) kullanıldı.
- Birinci Meclis senaryosu için [23 Nisan 1920 ilk oturum tutanağı](https://www5.tbmm.gov.tr/tutanaklar/TUTANAK/TBMM/d01/c001/tbmm01001001.pdf), [24 Nisan oturum tutanağı](https://www5.tbmm.gov.tr/tutanaklar/TUTANAK/TBMM/d01/c001/tbmm01001002.pdf) ve [20 Ocak 1921 oturum tutanağı](https://www5.tbmm.gov.tr/tutanaklar/TUTANAK/TBMM/d01/c007/tbmm01007135.pdf) kullanıldı.
- Montgomery senaryosu için [Rosa Parks’ın tutuklanma kayıtları](https://www.archives.gov/education/lessons/rosa-parks), [Stanford King Enstitüsü’nün boykot kronolojisi](https://kinginstitute.stanford.edu/montgomery-bus-boycott), [Browder v. Gayle dosyası](https://kinginstitute.stanford.edu/browder-v-gayle-352-us-903) ve [20 Aralık açıklaması](https://kinginstitute.stanford.edu/king-papers/documents/statement-ending-bus-boycott) kullanıldı.
- Yeni Zelanda senaryosu için [1893 dilekçesinin sayısal dökümü](https://nzhistory.govt.nz/page/about-suffrage-petition), [Meri Te Tai Mangakāhia’nın Kotahitanga konuşması](https://nzhistory.govt.nz/people/meri-mangakahia), [yasama ve genel seçim kronolojisi](https://teara.govt.nz/en/voting-rights/page-4) ve [Māori seçim çevrelerinin 20 Aralık kaydı](https://nzhistory.govt.nz/page/women-vote-maori-seats-first-time) kullanıldı.
- Berlin Duvarı senaryosu için [9 Kasım kronolojisi](https://www.chronik-der-mauer.de/chronik/_year1989/_month11/?language=de&year=1989&filter=1&dokument=0&audio=0&video=0&foto=0&month=11&moc=1), [seyahat düzenlemesinin metni](https://www.chronik-der-mauer.de/material/180400/schabowskis-zettel-zeitweilige-uebergangsregelung-des-ddr-ministerrates-fuer-reisen-und-staendige-ausreise-aus-der-ddr-9-november-1989) ve [19.05 AP haberi](https://www.chronik-der-mauer.de/material/180339/ap-eilmeldung-ddr-oeffnet-grenzen-9-november-1989-19-05-uhr) kullanıldı.
- Dandi senaryosu için Gandhi Heritage Portal’da yayımlanan [mektup ve arka plan](https://www.gandhiheritageportal.org/background-to-the-salt-satyagraha), [yürüyüş güzergâhı](https://www.gandhiheritageportal.org/virtual-dandi-march), [Dharasana kronolojisi](https://www.gandhiheritageportal.org/post-dandi-march-events) ve [1931 anlaşması](https://www.gandhiheritageportal.org/gandhi-irwin-pact) kullanıldı.
- III. Richard senaryosunda [Leicester Üniversitesi kazı ve harita kayıtları](https://le.ac.uk/richard-iii/discovery), [2014 tarihli kimlik incelemesi](https://pmc.ncbi.nlm.nih.gov/articles/PMC4268703/) ve [yeniden defin kaydı](https://le.ac.uk/richard-iii/reinterring/road-to-reinterment) karşılaştırıldı. Kayıt editörü ve iki final kurgusal.
- Mary Rose senaryosu için [batış tanıklıklarını değerlendiren müze kaydı](https://maryrose.org/discover/history/why-did-the-mary-rose-sink/), [kazı ve 1982 kaldırma kronolojisi](https://maryrose.org/recovering-the-mary-rose/) ile [gövdenin koruma ve ölçüm kaydı](https://maryrose.org/discover/conservation/the-ship/) karşılaştırıldı. Kayıt asistanı ve iki final kurgusal.
- Toprak Askerler senaryosunda [UNESCO’nun mezar kompleksi kaydı](https://whc.unesco.org/en/list/441/), [kuyu keşfi ve müze tarihçesi](https://www.smithsonianmag.com/history/terra-cotta-soldiers-on-the-march-30942673/) ve [asker heykelleri ile döşeme tuğlalarının mikroskopla karşılaştırıldığı 2017 çalışması](https://doi.org/10.15184/aqy.2017.126) kullanıldı. Kazı asistanı ve iki final kurgusal.
- Ötzi senaryosunda [Güney Tirol Arkeoloji Müzesi’nin kurtarma ve sınır ölçümü kaydı](https://www.iceman.it/en/oetzi/the-discovery), [radyokarbon yaş aralığı](https://doi.org/10.1016/j.xgen.2023.100377) ve [2017 bakır kökeni incelemesi](https://doi.org/10.1371/journal.pone.0179263) karşılaştırıldı. Arşiv görevi ve iki final kurgusal.
- Pompeii senaryosunda [Genç Plinius’un Tacitus’a mektupları](https://www.gutenberg.org/ebooks/2811), [UNESCO’nun kazı ve alçı döküm kaydı](https://whc.unesco.org/en/list/829/) ve [51 ile 52 numaralı buluntuların da incelendiği 2024 araştırması](https://pmc.ncbi.nlm.nih.gov/articles/PMC11627482/) kullanıldı. Kayıt editörü ve iki final kurgusal.
- Antikythera senaryosunda [çıkarma ve inceleme kronolojisi](https://www.antikythera-mechanism.gr/history), [82 parçanın envanteri](https://www.antikythera-mechanism.gr/data/fragments), [Saros ile Ekseligmos kadranları üzerine çalışma](https://doi.org/10.1371/journal.pone.0103275) ve [2021 ön yüz modeli](https://doi.org/10.1038/s41598-021-84310-w) karşılaştırıldı. Müze görevi ve iki final kurgusal.
- Sutton Hoo senaryosu için [Lack ve Wagstaff’ın 1939 fotoğraf albümleri](https://www.nationaltrust.org.uk/visit/suffolk/sutton-hoo/historic-image-collection-at-sutton-hoo), [kazının ve bağışın müze kaydı](https://www.britishmuseum.org/collection/galleries/sutton-hoo-and-europe) ile [miğferin 1946 ve 1971 birleştirme kayıtları](https://www.britishmuseum.org/collection/object/H_1939-1010-93) karşılaştırıldı. Arşivci rolü ve iki final kurgusal.
- Lascaux senaryosu için [Lascaux merkezinin keşif anlatısı](https://lascaux.fr/fr/histoire-de-la-decouverte/), [UNESCO’nun koruma kaydı](https://whc.unesco.org/en/list/85/) ve [lekeli, rengi açılmış ve lekesiz yüzeyleri karşılaştıran açık erişimli çalışma](https://doi.org/10.1128/msystems.01233-23) kullanıldı. Koruma ve sergi asistanı ile iki final kurgusal.
- Tutankhamun senaryosu için [Howard Carter’ın ilk sezon günlüğü](https://www.griffith.ox.ac.uk/discoveringTut/journals-and-diaries/season-1/diary.html), [Arthur Mace’in 21 numaralı sandık kayıtları](https://www.griffith.ox.ac.uk/discoveringTut/journals-and-diaries/season-1/mace.html) ve [Alfred Lucas’ın 21d numaralı giysiye ilişkin koruma notları](https://www.griffith.ox.ac.uk/discoveringTut/conservation/4lucasn1.html) karşılaştırıldı. Kazı asistanı ve iki final kurgusal.
- Rosetta senaryosunda [taşın katalog kaydı](https://www.britishmuseum.org/collection/object/Y_EA24), [Thomas Young’ın 1823 tarihli çalışması](https://archive.org/details/anaccountsomere01youngoog) ve [Champollion’un 1822 tarihli Dacier mektubu](https://fr.wikisource.org/wiki/Lettre_%C3%A0_M._Dacier_relative_%C3%A0_l%E2%80%99alphabet_des_hi%C3%A9roglyphes_phon%C3%A9tiques) karşılaştırıldı. Editör rolü ve iki final kurgusal.
- Halifax senaryosu için [Nova Scotia Arşivi’ndeki Andrew Cobb ve Dr. C. C. Ligoure tanıklıkları, Clara MacIntosh’un ziyaret kayıtları ve Alice Duffus’un Dwyer Evi raporu](https://archives.novascotia.ca/explosion/personal/) ile [Samuel Henry Prince’in 1920 tarihli incelemesindeki demiryolu, tramvay ve yardım kayıtları](https://www.gutenberg.org/ebooks/37580) karşılaştırıldı. Gönüllü rolü ve iki final kurgusal.
- Boston senaryosu için [Boston Halk Kütüphanesi’nin 1919 tarihli fotoğraf ve gazete kupürleri](https://www.flickr.com/photos/boston_public_library/sets/72157624622085789/), [Stephen Puleo’nun Clougherty ailesini ve hukuk sürecini inceleyen kitabı](https://books.google.com/books?id=yWtJGLG0aEcC) ile [UMass Boston’ın Langone Park ölçümleri](https://blogs.umb.edu/fiskecenter/2019/01/14/results-of-geophysical-survey-at-langone-park-100-years-since-the-great-molasses-flood/) karşılaştırıldı. Gönüllü rolü ve iki final kurgusal.
- [Charles Davy’nin 1755 Lizbon tanıklığı](https://sourcebooks.fordham.edu/mod/1755lisbonquake.asp) ile [Angela Santos ve Delminda Rijo’nun Santo Estêvão kayıtlarına dayanan açık erişimli çalışması](https://doi.org/10.3390/geosciences12080286), sarsıntı, su baskını, yangın ve geçici barınma verilerini ayrı ayrı izlemeye yarıyor. Kâtip ve senaryonun iki finali kurgusal.
- [NASA görev kaydı](https://www.nasa.gov/mission/apollo-13/) ve [görev ayrıntıları](https://www.nasa.gov/missions/apollo/apollo-13-mission-details/) Apollo 13 anlatısının tarihleri ve filtre uyarlaması için kullanıldı.
- Bilim kurgu için [The Time Machine](https://www.gutenberg.org/ebooks/35) içindeki küçük fiziksel belirtiler ve [Outer Wilds](https://www.mobiusdigitalgames.com/outer-wilds.html) tanıtımındaki zaman döngüsü incelendi. Yankı İstasyonu'nda saatin camına vurmak kimliğe dair bir ipucu verir.
- Korku için [The Tell-Tale Heart](https://www.gutenberg.org/ebooks/2148) içindeki ses tekrarları ve [DREDGE](https://www.dredge.game/) tanıtımındaki denizcilik işleri incelendi. Sis Nöbeti’nde çay kaşığının sesi gerçeküstü bir konuşmayı başlatır.
- Bulmaca için [The Secret Garden](https://www.gutenberg.org/ebooks/17396) içindeki gömülü anahtar ve [Monument Valley](https://www.monumentvalleygame.com/) tanıtımındaki değişen yollar incelendi. Kum Saati Bahçesi’nde bir gülün gölgesi tıkalı oluğu açmak için gereken kayışı buldurur.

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

### Katalog, türler ve zekâ oyunları

`addedAt` ilk eklenme zamanıdır. Eski kayıtlarda Git geçmişi esas alınır. Yeni öyküyü aynı ISO 8601 zaman damgasıyla yedi kataloğa ekleyin. Birlikte yayımlananlar dosya sırasını korur. `year` anlatılan olayın yılıdır. Varsayılan görünüm eklenme zamanına göre azalan sırada 20 kayıt gösterir. İkinci katalog sayfası örneği `/tr/catalog/page/2/`. Arama, sıralama, süre ve türe göre daraltılan listelerde sorgu parametreleri kullanılır.

`category` ana konuyu veya türü, `genres` diğer ilgili türleri taşır. Kategori sayıları yalnızca ana kategoriye göre hesaplanır. Tarihsel konularda en az on farklı kaynaklı olay, kurgu türlerinde en az on farklı öykü korunur. Rol yapma etiketinde oyuncu bir karakter adına seçim yapar. Gerçek olaylarda sonuç değişmez. `puzzles` kayıtlarında `puzzle.question`, sayısal `puzzle.answer` ve `puzzle.solution` bulunur. Yanıt tarayıcıda kontrol edilir. Bu bölümdeki soruları ve çözümleri Markdown ve JSON indirmelerinde de doğrulayın.

Yeni dokuz kısa kurgunun Türkçe ve İngilizce metinleri, her öyküye özgü çizimleri ve mantık soruları bu proje için hazırlandı. Diğer beş dildeki öykü çevirilerinin ilk taslağında Google Translate kullanıldı. Dil editörü kontrolü bekleniyor.
