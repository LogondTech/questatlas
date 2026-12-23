"use client";
import { useEffect, useState } from "react";
import { LogIn, LogOut } from "lucide-react";
import type { User } from "../../src/account/model";
import UsersPanel from "./UsersPanel";
import { accountRequest } from "./request";

type Session = { configured: boolean; user: User | null };

export default function Account() {
  const [session, setSession] = useState<Session>();
  const [name, setName] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const callback = new URLSearchParams(location.search).get("giris");
    if (callback) {
      setNotice(
        callback === "askida"
          ? "Bu hesap askıya alındı."
          : "GitHub girişi tamamlanamadı. Tekrar deneyebilirsin.",
      );
      history.replaceState(history.state, "", location.pathname);
    }
    accountRequest<Session>("session")
      .then((value) => {
        setSession(value);
        setName(value.user?.name ?? "");
      })
      .catch((error: Error) => {
        setNotice(error.message);
        setFailed(true);
      });
  }, []);

  const user = session?.user;
  async function save() {
    setBusy(true);
    setNotice("");
    try {
      const value = await accountRequest<{ user: User }>("profile", { name });
      setSession({ configured: true, user: value.user });
      setName(value.user.name);
      setNotice("Profil kaydedildi.");
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setNotice("");
    try {
      await accountRequest("logout", {});
      setSession({ configured: true, user: null });
      setName("");
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="account-panel" aria-label="Profil">
        <p role="status" className="notice">
          {notice}
        </p>
        {!session && !failed && <p>Oturum kontrol ediliyor…</p>}
        {session && !session.configured && (
          <p>Bu ortamda GitHub girişi henüz yapılandırılmadı.</p>
        )}
        {session?.configured && !user && (
          <>
            <h2>Oturum aç</h2>
            <p>
              İlk girişinde GitHub hesabınla bir QuestAtlas profili oluşturulur.
            </p>
            <a href="/api/account/login" className="button button-primary">
              <LogIn size={18} /> GitHub ile giriş
            </a>
          </>
        )}
        {user && (
          <>
            <h2>Profil</h2>
            <p>
              @{user.login} · {user.role === "admin" ? "Yönetici" : "Üye"}
            </p>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void save();
              }}
            >
              <label>
                Görünen ad
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={80}
                />
              </label>
              <div className="actions">
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={busy}
                >
                  Profili kaydet
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  disabled={busy}
                  onClick={() => void logout()}
                >
                  <LogOut size={16} /> Çıkış yap
                </button>
              </div>
            </form>
          </>
        )}
      </section>
      {user?.role === "admin" && <UsersPanel self={user.id} />}
    </>
  );
}
