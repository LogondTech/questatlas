import Link from "next/link";
import { words, url, type Lang } from "../src/languages";
const authorities = [
  ["Türkiye · KVKK", "https://www.kvkk.gov.tr/"],
  ["EU · GDPR", "https://eur-lex.europa.eu/eli/reg/2016/679/oj"],
  ["Deutschland · BfDI", "https://www.bfdi.bund.de/"],
  ["France · CNIL", "https://www.cnil.fr/"],
  ["Italia · Garante", "https://www.garanteprivacy.it/"],
  ["España · AEPD", "https://www.aepd.es/"],
  ["UK · ICO", "https://ico.org.uk/"],
  ["السعودية · SDAIA", "https://dgp.sdaia.gov.sa/"],
  ["الإمارات · UAE", "https://u.ae/"],
];
export default function Policy({
  lang,
  cookies,
}: {
  lang: Lang;
  cookies: boolean;
}) {
  const t = words[lang];
  return (
    <section className="policy">
      <p>{t.status}</p>
      {cookies ? (
        <>
          <p>{t.cookieNote}</p>
          <p>
            <code>__Host-qa_oauth</code> · {t.oauth}
          </p>
          <p>
            <code>__Host-qa_session</code> · {t.session}
          </p>
          <Link prefetch={false} href={url(lang, "privacy")}>
            {t.privacy}
          </Link>
        </>
      ) : (
        <>
          <p>{t.processing}</p>
          <p>{t.profileNote}</p>
          <p>{t.rightsNote}</p>
          <div className="map-nav">
            {authorities.map(([name, link]) => (
              <a href={link} key={name}>
                {name} ↗
              </a>
            ))}
          </div>
          <Link prefetch={false} href={url(lang, "cookies")}>
            {t.cookies}
          </Link>
        </>
      )}
      <div className="map-nav">
        <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare ↗</a>
        <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
          GitHub ↗
        </a>
      </div>
    </section>
  );
}
