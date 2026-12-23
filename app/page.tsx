import Link from "next/link";
import { ArrowRight, Braces, Download, PlugZap } from "lucide-react";
import { stories } from "../src/catalog";
import StoryCard from "./StoryCard";

export default function Page() {
  return (
    <div className="container">
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">
            <span /> OYUN SENARYOSU KÜTÜPHANESİ
          </p>
          <h1>
            Bir sonraki oyunun
            <br />
            burada başlar<span>.</span>
          </h1>
          <p className="hero-summary">
            Türkçe oyun senaryolarını keşfet. Karakterleri, görevleri ve
            alternatif finalleri hazır paketler halinde indir.
          </p>
          <div className="actions">
            <Link href="/katalog/" className="button button-primary">
              Kataloğu keşfet <ArrowRight size={18} />
            </Link>
            <Link href="/senaryo/yanki/" className="button button-outline">
              Örnek senaryoyu oku
            </Link>
          </div>
        </div>
        <Link href="/senaryo/yanki/" className="hero-caption">
          Yankı İstasyonu <ArrowRight size={15} />
        </Link>
      </section>
      <section className="featured">
        <div className="section-heading">
          <div>
            <h2>Öne çıkan senaryolar</h2>
            <p>Farklı türlerden, prototipe hazır hikâyeler.</p>
          </div>
          <Link href="/katalog/" className="text-link">
            Tüm senaryolar <ArrowRight size={17} />
          </Link>
        </div>
        <div className="story-grid">
          {stories.slice(0, 3).map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      </section>
      <section className="integration" id="entegrasyon">
        <div>
          <p className="eyebrow">
            <span /> GELİŞTİRİCİLER İÇİN
          </p>
          <h2>Senaryoyu aracına taşı</h2>
          <p>
            Markdown ve JSON dosyalarını doğrudan indir. Kataloğu REST API
            üzerinden sorgula ya da yerel MCP istemcine bağla.
          </p>
          <div className="integration-links">
            <a href="/api/scenarios" className="text-link">
              <Braces size={17} /> REST kataloğu
            </a>
            <details>
              <summary className="text-link">
                <PlugZap size={17} /> MCP kurulumu
              </summary>
              <p>
                MCP istemcinde komut olarak <code>node</code>, argüman olarak
                yerel kurulumundaki <code>mcp.js</code> dosyasının tam yolunu
                kullan.
              </p>
              <p>
                <code>search_scenarios</code> ile ara ve dönen kimliği{" "}
                <code>get_scenario</code> aracına gönder.
              </p>
            </details>
          </div>
        </div>
        <div className="code-card">
          <span>
            <Download size={15} /> Örnek istek
          </span>
          <code>GET /api/scenarios?q=korku</code>
          <code>GET /api/scenarios/fener.json</code>
        </div>
      </section>
    </div>
  );
}
