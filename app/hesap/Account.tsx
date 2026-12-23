"use client";
import labels from "./labels.json";
import type { Lang } from "../../src/languages";
import { useEffect, useState } from "react";
import { LogIn, LogOut } from "lucide-react";
import type { User } from "../../src/account/model";
import UsersPanel from "./UsersPanel";
import { accountRequest } from "./request";

type Session = { configured: boolean; user: User | null };

export default function Account({ lang }: { lang: Lang }) {
  const t = labels[lang];
  const [session, setSession] = useState<Session>();
  const [name, setName] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const callback = new URLSearchParams(location.search).get("login");
    if (callback) {
      setNotice(callback === "suspended" ? t.suspended : t.loginError);
      history.replaceState(history.state, "", location.pathname);
    }
    accountRequest<Session>("session")
      .then((value) => {
        setSession(value);
        setName(value.user?.name ?? "");
      })
      .catch((error: Error) => {
        setNotice(lang === "tr" ? error.message : t.error);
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
      setNotice(t.saved);
    } catch (error) {
      setNotice(lang === "tr" ? (error as Error).message : t.error);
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
      setNotice(lang === "tr" ? (error as Error).message : t.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="account-panel" aria-label={t.profile}>
        <p role="status" className="notice">
          {notice}
        </p>
        {!session && !failed && <p>{t.checking}</p>}
        {session && !session.configured && <p>{t.off}</p>}
        {session?.configured && !user && (
          <>
            <h2>{t.login}</h2>
            <p>{t.newUser}</p>
            <a
              href={"/api/account/login?lang=" + lang}
              className="button button-primary"
            >
              <LogIn size={18} /> {t.github}
            </a>
          </>
        )}
        {user && (
          <>
            <h2>{t.profile}</h2>
            <p>
              @{user.login} · {user.role === "admin" ? t.admin : t.member}
            </p>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void save();
              }}
            >
              <label>
                {t.display}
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
                  {t.save}
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  disabled={busy}
                  onClick={() => void logout()}
                >
                  <LogOut size={16} /> {t.logout}
                </button>
              </div>
            </form>
          </>
        )}
      </section>
      {user?.role === "admin" && <UsersPanel lang={lang} self={user.id} />}
    </>
  );
}
