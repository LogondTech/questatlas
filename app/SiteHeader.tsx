import Link from "next/link";
import { Compass, CircleUserRound } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand">
          <span className="brand-icon">
            <Compass size={20} />
          </span>
          QuestAtlas
        </Link>
        <nav className="main-nav" aria-label="Ana menü">
          <Link href="/katalog/">Katalog</Link>
          <Link href="/#entegrasyon">API ve MCP</Link>
        </nav>
        <Link href="/hesap/" className="button button-outline account-link">
          <CircleUserRound size={16} /> Hesabım
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Link href="/" className="brand">
          <span className="brand-icon">
            <Compass size={18} />
          </span>
          QuestAtlas
        </Link>
        <span>Türkçe oyun senaryosu kütüphanesi</span>
        <Link href="/katalog/">Kataloğa git</Link>
      </div>
    </footer>
  );
}
