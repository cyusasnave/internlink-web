"use client";

import { ArrowLeft, MessageSquare, Send } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, fmtRelative, fmtTime } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useLive } from "@/lib/live";
import type { ChatMessage, Thread } from "@/lib/types";
import { Avatar, Button, cx, EmptyState, ErrorNote, ICON, Loading, StatusChip, TextArea } from "./ui";

/** Inbox: one conversation per application, live over WebSocket. */
export function MessagesView() {
  const { t, locale } = useI18n();
  const { user } = useAuth();
  const { on, refreshCounts, connected } = useLive();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const selectedId = params.get("thread") ? Number(params.get("thread")) : null;

  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const loadThreads = useCallback(async () => {
    const list = await api.get<Thread[]>("/api/messages/threads").catch(() => [] as Thread[]);
    if (selectedId && !list.some((x) => x.applicationId === selectedId)) {
      const info = await api.get<Thread>(`/api/messages/threads/${selectedId}/info`).catch(() => null);
      if (info) list.unshift(info);
    }
    setThreads(list);
  }, [selectedId]);

  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  const loadMessages = useCallback(async () => {
    if (!selectedId) return;
    try {
      setMessages(await api.get<ChatMessage[]>(`/api/messages/threads/${selectedId}`));
      setError(null);
      setThreads((all) => all?.map((th) => (th.applicationId === selectedId ? { ...th, unread: 0 } : th)) ?? all);
      refreshCounts();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e));
    }
  }, [selectedId, refreshCounts]);

  useEffect(() => {
    setMessages(null);
    void loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  useEffect(
    () =>
      on("message", (m) => {
        setThreads((all) => {
          if (!all) return all;
          const found = all.some((th) => th.applicationId === m.applicationId);
          if (!found) {
            void loadThreads();
            return all;
          }
          const updated = all.map((th) =>
            th.applicationId === m.applicationId
              ? { ...th, lastMessage: m, unread: m.applicationId === selectedId || m.senderId === user?.id ? 0 : th.unread + 1 }
              : th,
          );
          return [...updated].sort((a, b) => (b.lastMessage?.createdAt ?? "").localeCompare(a.lastMessage?.createdAt ?? ""));
        });
        if (m.applicationId === selectedId) {
          setMessages((all) => (all && !all.some((x) => x.id === m.id) ? [...all, m] : all));
          if (m.senderId !== user?.id) void api.get(`/api/messages/threads/${selectedId}`).then(() => refreshCounts());
        }
      }),
    [on, selectedId, user, loadThreads, refreshCounts],
  );

  useEffect(
    () =>
      on("read", (r) => {
        if (r.applicationId === selectedId) {
          setMessages((all) => all?.map((m) => (m.senderId === user?.id && !m.readAt ? { ...m, readAt: new Date().toISOString() } : m)) ?? all);
        }
      }),
    [on, selectedId, user],
  );

  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    const body = draft.trim();
    if (!body || !selectedId) return;
    setSending(true);
    try {
      const m = await api.post<ChatMessage>(`/api/messages/threads/${selectedId}`, { body });
      setMessages((all) => (all && !all.some((x) => x.id === m.id) ? [...all, m] : all));
      setDraft("");
      setThreads((all) => {
        if (!all) return all;
        const updated = all.map((th) => (th.applicationId === selectedId ? { ...th, lastMessage: m } : th));
        return [...updated].sort((a, b) => (b.lastMessage?.createdAt ?? "").localeCompare(a.lastMessage?.createdAt ?? ""));
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err));
    } finally {
      setSending(false);
    }
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  };

  const select = (id: number | null) => router.replace(id ? `${pathname}?thread=${id}` : pathname);
  const current = threads?.find((th) => th.applicationId === selectedId) ?? null;

  if (!threads) return <Loading />;

  return (
    <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]" style={{ minHeight: 520 }}>
      <section className={cx("ui-card overflow-hidden", selectedId != null && "hidden xl:block")} aria-label={t("Conversations")}>
        {threads.length === 0 ? (
          <EmptyState icon={MessageSquare} title={t("No messages yet")} text={t("Open an application and send a message to start a conversation.")} />
        ) : (
          <ul>
            {threads.map((th) => (
              <li key={th.applicationId}>
                <button
                  type="button"
                  onClick={() => select(th.applicationId)}
                  className={cx("ui-compact w-full text-left px-5 hover:bg-grey-50", th.applicationId === selectedId && "bg-grey-100")}
                  style={{ paddingLeft: 20, paddingRight: 20 }}
                  aria-current={th.applicationId === selectedId ? "true" : undefined}
                >
                  <Avatar name={th.counterpartName} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="ui-medium truncate">{th.counterpartName}</span>
                      {th.lastMessage && <span className="ui-muted text-sm shrink-0">{fmtRelative(th.lastMessage.createdAt, locale)}</span>}
                    </div>
                    <div className="ui-muted truncate">{th.internshipTitle}</div>
                    {th.lastMessage && <div className={cx("truncate", th.unread > 0 ? "ui-semibold" : "ui-soft")}>{th.lastMessage.body}</div>}
                  </div>
                  {th.unread > 0 && <span className="ui-badge">{th.unread}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={cx("ui-card flex flex-col", !selectedId && "hidden xl:flex")} aria-label={t("Conversation")}>
        {!selectedId || !current ? (
          <EmptyState icon={MessageSquare} title={t("Pick a conversation")} text={t("Messages stay with the application they are about.")} />
        ) : (
          <>
            <header className="flex items-center gap-3 p-4 border-b border-grey-100 flex-wrap">
              <button type="button" className="ui-iconbtn xl:hidden" aria-label={t("Back to conversations")} onClick={() => select(null)}>
                <ArrowLeft {...ICON} />
              </button>
              <Avatar name={current.counterpartName} />
              <div className="min-w-0 flex-1">
                <div className="ui-heading-s truncate">{current.counterpartName}</div>
                <div className="ui-muted truncate">{current.internshipTitle}</div>
              </div>
              <StatusChip status={current.status} />
            </header>
            <div className="flex-1 overflow-y-auto p-4" style={{ maxHeight: 520, minHeight: 320 }}>
              {error && <ErrorNote message={error} />}
              {!messages ? (
                <Loading />
              ) : messages.length === 0 ? (
                <p className="ui-muted text-center py-12">{t("Say hello. Keep it short and polite.")}</p>
              ) : (
                <div className="ui-chat">
                  {messages.map((m, idx) => {
                    const mine = m.senderId === user?.id;
                    const day = fmtDate(m.createdAt, locale, true);
                    const showDay = idx === 0 || fmtDate(messages[idx - 1].createdAt, locale, true) !== day;
                    return (
                      <div key={m.id} className="contents">
                        {showDay && <div className="ui-muted text-center text-sm my-2">{day}</div>}
                        <div className={cx("ui-bubble", mine && "is-mine")}>{m.body}</div>
                        <div className={cx("ui-muted text-sm", mine ? "self-end" : "self-start")}>
                          {fmtTime(m.createdAt, locale)}
                          {mine && m.readAt ? ` · ${t("Seen")}` : ""}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={endRef} />
                </div>
              )}
            </div>
            <form onSubmit={send} className="flex items-end gap-3 p-4 border-t border-grey-100">
              <TextArea
                aria-label={t("Write a message")}
                placeholder={t("Write a message")}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKey}
                rows={2}
                style={{ height: 72, resize: "none", flex: 1 }}
                maxLength={4000}
              />
              <Button type="submit" variant="primary" icon={Send} loading={sending} disabled={!draft.trim()}>
                {t("Send")}
              </Button>
            </form>
            {!connected && <p className="ui-muted text-sm px-4 pb-3">{t("Live updates are reconnecting. Messages still send.")}</p>}
          </>
        )}
      </section>
    </div>
  );
}
