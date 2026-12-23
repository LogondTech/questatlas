"use client";
import labels from "./labels.json";
import type { Lang } from "../../src/languages";
import { useEffect, useState } from "react";
import type { User } from "../../src/account/model";
import { accountRequest } from "./request";

type Page = { users: User[]; next: number | null };

export default function UsersPanel({
  self,
  lang,
}: {
  self: number;
  lang: Lang;
}) {
  const t = labels[lang];
  const [page, setPage] = useState<Page>();
  const [cursors, setCursors] = useState([0]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const after = cursors.at(-1) ?? 0;

  useEffect(() => {
    let active = true;
    accountRequest<Page>("users?after=" + after)
      .then((value) => {
        if (active) setPage(value);
      })
      .catch((error: Error) => {
        if (active) setNotice(lang === "tr" ? error.message : t.error);
      });
    return () => {
      active = false;
    };
  }, [after]);

  async function change(id: number, action: string) {
    setBusy(true);
    setNotice("");
    try {
      await accountRequest("users", { id, change: action });
      setPage(await accountRequest<Page>("users?after=" + after));
      setNotice(t.updated);
    } catch (error) {
      setNotice(lang === "tr" ? (error as Error).message : t.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-panel">
      <h2>{t.manage}</h2>
      <p role="status" className="notice">
        {notice}
      </p>
      {page && (
        <>
          <ul className="member-list">
            {page.users.map((user) => (
              <li key={user.id}>
                <div className="member-info">
                  <strong>{user.name}</strong>
                  <small>
                    @{user.login} · {user.role === "admin" ? t.admin : t.member}{" "}
                    · {user.active ? t.active : t.paused}
                  </small>
                </div>
                {user.id === self ? (
                  <small>{t.you}</small>
                ) : (
                  <>
                    <button
                      className="button button-outline"
                      disabled={busy}
                      onClick={() =>
                        void change(
                          user.id,
                          user.role === "admin" ? "member" : "admin",
                        )
                      }
                    >
                      {user.role === "admin" ? t.demote : t.promote}
                    </button>
                    <button
                      className="button button-outline"
                      disabled={busy}
                      onClick={() =>
                        void change(user.id, user.active ? "disable" : "enable")
                      }
                    >
                      {user.active ? t.disable : t.enable}
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
          <div className="actions">
            <button
              className="button button-outline"
              disabled={busy || cursors.length === 1}
              onClick={() => {
                setPage(undefined);
                setCursors(cursors.slice(0, -1));
              }}
            >
              {t.prev}
            </button>
            <button
              className="button button-outline"
              disabled={busy || page.next === null}
              onClick={() => {
                if (page.next !== null) {
                  setPage(undefined);
                  setCursors([...cursors, page.next]);
                }
              }}
            >
              {t.next}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
