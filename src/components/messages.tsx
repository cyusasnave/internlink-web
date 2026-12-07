"use client";

import { ArrowLeft, ArrowUp, Loader2, MessageSquare } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, fmtRelative, fmtTime } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useLive } from "@/lib/live";
import type { ChatMessage, Thread } from "@/lib/types";
import {
  Avatar,
  cx,
  EmptyState,
  ErrorNote,
  ICON,
  Loading,
  StatusChip,
  TextArea,
} from "./ui";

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
    const list = await api
      .get<Thread[]>("/api/messages/threads")
      .catch(() => [] as Thread[]);
    if (selectedId && !list.some((x) => x.applicationId === selectedId)) {
      const info = await api
        .get<Thread>(`/api/messages/threads/${selectedId}/info`)
        .catch(() => null);
      if (info) list.unshift(info);
    }
    setThreads(list);
  }, [selectedId]);

  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  // Wide screens show both panes: open the latest conversation instead of an empty pane.
  useEffect(() => {
    if (
      !selectedId &&
      threads &&
      threads.length > 0 &&
      window.matchMedia("(min-width: 1024px)").matches
    ) {
      router.replace(`${pathname}?thread=${threads[0].applicationId}`);
    }
  }, [selectedId, threads, router, pathname]);

  const loadMessages = useCallback(async () => {
    if (!selectedId) return;
    try {
      setMessages(
        await api.get<ChatMessage[]>(`/api/messages/threads/${selectedId}`),
      );
      setError(null);
      setThreads(
        (all) =>
          all?.map((th) =>
            th.applicationId === selectedId ? { ...th, unread: 0 } : th,
          ) ?? all,
      );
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
              ? {
                  ...th,
                  lastMessage: m,
                  unread:
                    m.applicationId === selectedId || m.senderId === user?.id
                      ? 0
                      : th.unread + 1,
                }
              : th,
          );
          return [...updated].sort((a, b) =>
            (b.lastMessage?.createdAt ?? "").localeCompare(
              a.lastMessage?.createdAt ?? "",
            ),
          );
        });
        if (m.applicationId === selectedId) {
          setMessages((all) =>
            all && !all.some((x) => x.id === m.id) ? [...all, m] : all,
          );
          if (m.senderId !== user?.id)
            void api
              .get(`/api/messages/threads/${selectedId}`)
              .then(() => refreshCounts());
        }
      }),
    [on, selectedId, user, loadThreads, refreshCounts],
  );

  useEffect(
    () =>
      on("read", (r) => {
        if (r.applicationId === selectedId) {
          setMessages(
            (all) =>
              all?.map((m) =>
                m.senderId === user?.id && !m.readAt
                  ? { ...m, readAt: new Date().toISOString() }
                  : m,
              ) ?? all,
          );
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
      const m = await api.post<ChatMessage>(
        `/api/messages/threads/${selectedId}`,
        { body },
      );
      setMessages((all) =>
        all && !all.some((x) => x.id === m.id) ? [...all, m] : all,
      );
      setDraft("");
      setThreads((all) => {
        if (!all) return all;
        const updated = all.map((th) =>
          th.applicationId === selectedId ? { ...th, lastMessage: m } : th,
        );
        return [...updated].sort((a, b) =>
          (b.lastMessage?.createdAt ?? "").localeCompare(
            a.lastMessage?.createdAt ?? "",
          ),
        );
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err));
    } finally {
      setSending(false);
    }
  };

  const composer = useRef<HTMLTextAreaElement>(null);
  // Grow with the text (one line up to about six), like a phone's message box.
  useLayoutEffect(() => {
    const el = composer.current;
    if (!el) return;
    const body = el.closest(".ui-inbox-chat")?.querySelector(".ui-chat-body");
    const atBottom = !body || body.scrollHeight - body.scrollTop - body.clientHeight < 40;
    el.style.height = "auto";
    const max = 140;
    el.style.height = `${Math.min(el.scrollHeight + 2, max)}px`;
    el.style.overflowY = el.scrollHeight + 2 > max ? "auto" : "hidden";
    // Keep the newest message in view while the box grows, like a phone's messaging app.
    if (body && atBottom) body.scrollTop = body.scrollHeight;
  }, [draft, selectedId]);

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Computers: Enter sends, Shift+Enter adds a line. Phones: Enter adds a line; the send button sends.
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (e.key === "Enter" && !e.shiftKey && !touch && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send();
    }
  };

  const select = (id: number | null) =>
    router.replace(id ? `${pathname}?thread=${id}` : pathname);
  const current =
    threads?.find((th) => th.applicationId === selectedId) ?? null;

  if (!threads) return <Loading />;

  return (
    <div className="ui-inbox grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)]">
      <section
        className={cx(
          "ui-card ui-inbox-list",
          selectedId != null && "is-collapsed",
        )}
        aria-label={t("Conversations")}
      >
        {threads.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title={t("No messages yet")}
            text={t(
              "Open an application and send a message to start a conversation.",
            )}
          />
        ) : (
          <ul className="flex flex-col gap-1 p-2">
            {threads.map((th) => (
              <li key={th.applicationId}>
                <button
                  type="button"
                  onClick={() => select(th.applicationId)}
                  className={cx(
                    "ui-thread",
                    th.applicationId === selectedId && "is-active",
                  )}
                  aria-current={
                    th.applicationId === selectedId ? "true" : undefined
                  }
                >
                  <Avatar name={th.counterpartName} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="ui-medium truncate">
                        {th.counterpartName}
                      </span>
                      {th.lastMessage && (
                        <span className="ui-muted text-sm shrink-0">
                          {fmtRelative(th.lastMessage.createdAt, locale)}
                        </span>
                      )}
                    </div>
                    <div className="ui-muted truncate">
                      {th.internshipTitle}
                    </div>
                    {th.lastMessage && (
                      <div
                        className={cx(
                          "truncate",
                          th.unread > 0 ? "ui-semibold" : "ui-soft",
                        )}
                      >
                        {th.lastMessage.body}
                      </div>
                    )}
                  </div>
                  {th.unread > 0 && (
                    <span className="ui-badge">{th.unread}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        className={cx(
          "ui-card ui-inbox-chat flex flex-col",
          !selectedId && "is-collapsed",
        )}
        aria-label={t("Conversation")}
      >
        {!selectedId || !current ? (
          <EmptyState
            icon={MessageSquare}
            title={t("Pick a conversation")}
            text={t("Messages stay with the application they are about.")}
          />
        ) : (
          <>
            <header className="ui-chat-head flex items-center gap-3 px-6 py-4 border-b border-grey-100 flex-wrap">
              <button
                type="button"
                className="ui-iconbtn ui-inbox-back"
                aria-label={t("Back to conversations")}
                onClick={() => select(null)}
              >
                <ArrowLeft {...ICON} />
              </button>
              <Avatar name={current.counterpartName} />
              <div className="min-w-0 flex-1">
                <div className="ui-heading-s truncate">
                  {current.counterpartName}
                </div>
                <div className="ui-muted truncate">
                  {current.internshipTitle}
                </div>
              </div>
              <span className="ui-chat-status">
                <StatusChip status={current.status} />
              </span>
            </header>
            <div className="ui-chat-body flex-1 overflow-y-auto px-6 py-5">
              {error && <ErrorNote message={error} />}
              {!messages ? (
                <Loading />
              ) : messages.length === 0 ? (
                <p className="ui-muted text-center py-12">
                  {t("Say hello. Keep it short and polite.")}
                </p>
              ) : (
                <div className="ui-chat">
                  {messages.map((m, idx) => {
                    const mine = m.senderId === user?.id;
                    const day = fmtDate(m.createdAt, locale, true);
                    const showDay =
                      idx === 0 ||
                      fmtDate(messages[idx - 1].createdAt, locale, true) !==
                        day;
                    return (
                      <div key={m.id} className="contents">
                        {showDay && (
                          <div className="ui-muted text-center text-sm my-2">
                            {day}
                          </div>
                        )}
                        <div className={cx("ui-bubble", mine && "is-mine")}>
                          {m.body}
                        </div>
                        <div
                          className={cx(
                            "ui-muted text-sm",
                            mine ? "self-end" : "self-start",
                          )}
                        >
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
            {!connected && (
              <p className="ui-chat-offline">
                {t("Live updates are reconnecting. Messages still send.")}
              </p>
            )}
            <form
              onSubmit={send}
              className={cx(
                "ui-composer",
                connected && "border-t border-grey-100",
              )}
            >
              <TextArea
                aria-label={t("Write a message")}
                placeholder={t("Write a message")}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKey}
                ref={composer}
                rows={1}
                className="ui-composer-input"
                maxLength={4000}
              />
              <button
                type="submit"
                className="ui-sendbtn"
                aria-label={t("Send")}
                title={t("Send")}
                disabled={!draft.trim() || sending}
              >
                {sending ? (
                  <Loader2 {...ICON} className="animate-spin" />
                ) : (
                  <ArrowUp {...ICON} />
                )}
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
