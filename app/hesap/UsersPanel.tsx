"use client";
import { useEffect, useState } from "react";
import type { User } from "../../src/account/model";
import { accountRequest } from "./request";

type Page = { users: User[]; next: number | null };

export default function UsersPanel({ self }: { self: number }) {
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
        if (active) setNotice(error.message);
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
      setNotice("Kullanıcı güncellendi.");
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-panel">
      <h2>Kullanıcı yönetimi</h2>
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
                    @{user.login} · {user.role === "admin" ? "Yönetici" : "Üye"}{" "}
                    · {user.active ? "Etkin" : "Askıda"}
                  </small>
                </div>
                {user.id === self ? (
                  <small>Sen</small>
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
                      {user.role === "admin" ? "Üye yap" : "Yönetici yap"}
                    </button>
                    <button
                      className="button button-outline"
                      disabled={busy}
                      onClick={() =>
                        void change(user.id, user.active ? "disable" : "enable")
                      }
                    >
                      {user.active ? "Askıya al" : "Etkinleştir"}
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
              Önceki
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
              Sonraki
            </button>
          </div>
        </>
      )}
    </section>
  );
}
