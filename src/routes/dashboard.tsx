import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Archive,
  Ban,
  Bot,
  Check,
  ChevronRight,
  Inbox,
  LockKeyhole,
  LogOut,
  Mail,
  MessageSquare,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Star,
  UserRound,
} from "lucide-react";
import { Logo, buttonClass } from "@/components/kvieta-ui";
export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Kvieta — Özel gelen kutusu" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Dashboard,
});
type Thread = {
  id: string;
  name: string;
  email: string;
  subject: string;
  topic: string;
  mailbox: string;
  status: string;
  unread: number;
  starred: number;
  created_at: number;
  updated_at: number;
  ai: { classification: string; confidence: number; state: string } | null;
};
type Message = {
  id: string;
  direction: string;
  state: string;
  text: string;
  created_at: number;
  attachments: { filename: string; url: string; type: string }[];
};
type Detail = {
  thread: Thread;
  messages: Message[];
  draft: string;
  older?: { before: number; beforeId: string } | null;
  ai: {
    classification: string;
    confidence: number;
    language: "tr" | "en";
    sourceIds: string[];
    sourceTitles: string[];
    state: string;
    suggestedReply: string;
    reason: string;
  } | null;
};
type Session = { replyAvailable: boolean; aiAvailable: boolean; localPreview: boolean };
type Listing = {
  threads: Thread[];
  counts: {
    total: number;
    unread: number;
    open: number;
    resolved: number;
    spam: number;
    attention: number;
    aiSuggested: number;
  };
  next: { before: number; afterId: string } | null;
};
const input =
  "min-h-11 w-full rounded-xl border border-border-strong bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/40";
const statusLabel: Record<string, string> = {
  open: "Açık",
  replied: "Yanıtlandı",
  resolved: "Çözüldü",
  archived: "Arşiv",
  received: "Alındı",
  sent: "Gönderildi",
  failed: "Gönderilemedi",
  unknown: "Teslim durumu belirsiz",
  pending: "Gönderim bekliyor",
  spam: "Spam",
  faq: "SSS yanıtı",
  known_issue: "Bilinen sorun",
  needs_human: "Senin incelemen gerekli",
  contact: "İletişim",
};
const date = (n: number) =>
  new Date(n).toLocaleString("tr-TR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
const errors: Record<string, string> = {
  credentials: "Şifre doğru değil. Tekrar dene.",
  rate_limit: "Çok fazla deneme yapıldı. Bir dakika sonra tekrar dene.",
  not_configured: "Giriş henüz kurulmadı. Önce yerel kurulum ekranından şifreni belirle.",
  reply_not_configured: "Yanıt göndermek için mail bağlantısını tamamla.",
  send_failed:
    "Mail servisi gönderimi kabul etmedi. Yanıtın kaybolmadı; bağlantını kontrol edip aynı yanıtı tekrar deneyebilirsin.",
  delivery_unknown:
    "Gönderim sonucu doğrulanamadı. Aynı yanıtı tekrar denemek için konuşmadaki “Gönderimi kontrol et” düğmesini kullan.",
  check_delivery:
    "Bu gönderimi mail servisinde kontrol et. Belirsiz bir maili otomatik olarak yeniden göndermiyoruz.",
  invalid_retry: "Bu gönderime ait metin farklı. Konuşmayı yenileyip kayıtlı yanıtı kullan.",
  ai_not_configured: "AI bağlantısı hazır değil.",
  ai_failed: "AI bu mesajı inceleyemedi. Mesaj sende kalmaya devam ediyor.",
  no_suggestion: "Bu inceleme için kullanılabilir bir yanıt taslağı yok.",
};
function Dashboard() {
  const [auth, setAuth] = useState<Session | null>(null),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [listing, setListing] = useState<Listing>({
      threads: [],
      counts: {
        total: 0,
        unread: 0,
        open: 0,
        resolved: 0,
        spam: 0,
        attention: 0,
        aiSuggested: 0,
      },
      next: null,
    }),
    [filter, setFilter] = useState(""),
    [mailbox, setMailbox] = useState(""),
    [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Detail | null>(null),
    [draft, setDraft] = useState(""),
    [confirmSend, setConfirmSend] = useState(false),
    [settings, setSettings] = useState(false);
  const requestVersion = useRef(0),
    listVersion = useRef(0),
    replyId = useRef(crypto.randomUUID()),
    lastActivity = useRef(Date.now());
  function clear() {
    requestVersion.current++;
    listVersion.current++;
    setAuth(null);
    setSelected(null);
    setDraft("");
    setListing({
      threads: [],
      counts: {
        total: 0,
        unread: 0,
        open: 0,
        resolved: 0,
        spam: 0,
        attention: 0,
        aiSuggested: 0,
      },
      next: null,
    });
    setConfirmSend(false);
  }
  async function api<T>(path: string, body?: unknown): Promise<T> {
    const response = await fetch("/api/admin" + path, {
      method: body === undefined ? "GET" : "POST",
      credentials: "same-origin",
      cache: "no-store",
      ...(body === undefined
        ? {}
        : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
    const data = await response.json();
    if (!response.ok) {
      if (response.status === 401 && path !== "/login") clear();
      throw Error(
        errors[data.error] ??
          (response.status === 401
            ? "Oturumun sona erdi. Yeniden giriş yap."
            : "İşlem tamamlanamadı. Tekrar deneyebilirsin."),
      );
    }
    return data as T;
  }
  async function restore() {
    try {
      setAuth(await api<Session>("/session"));
    } catch {
      /* Login screen contains no private state. */
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void restore();
  }, []);
  async function loadList(append = false) {
    const version = ++listVersion.current;
    try {
      const params = new URLSearchParams({ status: filter, mailbox });
      if (append && listing.next) {
        params.set("before", String(listing.next.before));
        params.set("afterId", listing.next.afterId);
      }
      const result = await api<Listing>("/threads?" + params);
      if (version === listVersion.current)
        setListing((old) => ({
          ...result,
          threads: append ? [...old.threads, ...result.threads] : result.threads,
        }));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => {
    if (auth) void loadList();
  }, [auth, filter, mailbox]);
  useEffect(() => {
    if (!auth) return;
    lastActivity.current = Date.now();
    const activity = () => {
      lastActivity.current = Date.now();
    };
    const timer = window.setInterval(() => {
      if (Date.now() - lastActivity.current > 29 * 60000) {
        void api("/logout", {}).catch(() => {});
        clear();
        setError("Güvenliğin için oturum kapatıldı. Yeniden giriş yap.");
      }
    }, 30000);
    window.addEventListener("pointerdown", activity);
    window.addEventListener("keydown", activity);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pointerdown", activity);
      window.removeEventListener("keydown", activity);
    };
  }, [auth]);
  async function perform(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const password = new FormData(form).get("password");
    await perform(async () => {
      await api("/login", { password });
      form.reset();
      setAuth(await api<Session>("/session"));
    });
  }
  async function select(id: string) {
    if (selected?.thread.id !== id && draft !== selected?.draft && draft.trim()) {
      await api("/threads/" + selected!.thread.id + "/draft", { text: draft });
    }
    const version = ++requestVersion.current;
    setError("");
    setNotice("");
    setConfirmSend(false);
    try {
      const detail = await api<Detail>("/threads/" + id);
      if (version !== requestVersion.current) return;
      setSelected({ ...detail, thread: { ...detail.thread, unread: 0 } });
      setDraft(detail.draft);
      replyId.current = crypto.randomUUID();
      await api("/threads/" + id + "/update", { unread: false });
      await loadList();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function update(body: unknown) {
    if (!selected) return;
    await perform(async () => {
      await api("/threads/" + selected.thread.id + "/update", body);
      setSelected(await api<Detail>("/threads/" + selected.thread.id));
      await loadList();
    });
  }
  async function aiAction(action: "apply" | "dismiss" | "restore") {
    if (!selected) return;
    await perform(async () => {
      const result = await api<{ ok: true; text?: string }>(
        "/threads/" + selected.thread.id + "/ai",
        { action },
      );
      const detail = await api<Detail>("/threads/" + selected.thread.id);
      setSelected(detail);
      if (result.text) {
        setDraft(result.text);
        setNotice("AI taslağı yanıt alanına alındı. Düzenleyip gönderebilirsin.");
      } else setNotice(action === "dismiss" ? "AI önerisi kapatıldı." : "AI önerisi geri açıldı.");
      await loadList();
    });
  }
  async function analyze() {
    if (!selected) return;
    await perform(async () => {
      await api("/threads/" + selected.thread.id + "/analyze", {});
      const detail = await api<Detail>("/threads/" + selected.thread.id);
      setSelected(detail);
      setNotice("Mesaj AI tarafından yeniden incelendi.");
      await loadList();
    });
  }
  async function send(text = draft, id: string = replyId.current) {
    if (!selected) return;
    const threadId = selected.thread.id;
    setConfirmSend(false);
    await perform(async () => {
      try {
        await api("/threads/" + threadId + "/reply", { text, requestId: id });
        setDraft("");
        replyId.current = crypto.randomUUID();
        setNotice("Yanıt mail servisine gönderildi.");
      } finally {
        const detail = await api<Detail>("/threads/" + threadId);
        setSelected(detail);
        if (detail.messages.some((m) => m.id === id && m.state === "sent")) setDraft("");
        await loadList();
      }
    });
  }
  const visible = listing.threads.filter((t) =>
    [t.name, t.email, t.subject]
      .join(" ")
      .toLocaleLowerCase("tr")
      .includes(search.toLocaleLowerCase("tr")),
  );
  if (loading)
    return (
      <main id="main" className="grid min-h-dvh place-items-center">
        <p role="status">Güvenli oturum kontrol ediliyor…</p>
      </main>
    );
  if (!auth)
    return (
      <main id="main" className="grid min-h-dvh place-items-center bg-surface px-5 py-12">
        <div className="w-full max-w-md">
          <a href="/" className="mb-10 inline-flex items-center gap-3">
            <Logo className="size-10" />
            <span className="text-xl font-semibold">Kvieta</span>
          </a>
          <section className="rounded-2xl border border-border bg-background p-7 shadow-soft sm:p-9">
            <div className="mb-6 grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
              <LockKeyhole className="size-6" />
            </div>
            <p className="text-xs uppercase tracking-[.16em] text-muted-foreground">
              Yalnızca sana ait
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Gelen kutuna gir.</h1>
            <p className="mt-3 text-muted-foreground">Mesajlar, konuşmalar ve küçük bir düzen.</p>
            <form onSubmit={signIn} className="mt-8 space-y-5">
              <label className="block text-sm font-medium">
                Şifren
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  maxLength={256}
                  className={input + " mt-2"}
                  autoFocus
                />
              </label>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <button
                disabled={busy}
                className={buttonClass("primary") + " w-full disabled:opacity-50"}
              >
                {busy ? "Kontrol ediliyor…" : "Güvenli giriş"}
                <ChevronRight className="size-4" />
              </button>
            </form>
          </section>
          <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4" />
            Oturum açılmadan mesajlar yüklenmez.
          </p>
        </div>
      </main>
    );
  return (
    <main id="main" className="min-h-dvh bg-surface">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-4 sm:px-7">
          <a href="/" className="flex items-center gap-2">
            <Logo className="size-8" />
            <span className="font-semibold">
              Kvieta <span className="ml-1 text-muted-foreground">/ Inbox</span>
            </span>
          </a>
          <div className="flex gap-2">
            <button
              className={buttonClass("secondary") + " !px-3 !py-2 text-sm"}
              onClick={() => setSettings(!settings)}
            >
              Oturum
            </button>
            <button
              disabled={busy}
              className={buttonClass("secondary") + " !px-3 !py-2 text-sm"}
              onClick={() =>
                void perform(async () => {
                  await api("/logout", {});
                  clear();
                })
              }
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7">
        {settings && (
          <section className="mb-5 rounded-xl border border-border bg-background p-5">
            <h2 className="font-semibold">Oturum ve mail bağlantısı</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Oturum en fazla 8 saat sürer; hareketsiz kaldığında otomatik kapanır.
            </p>
            <p className="mt-2 text-sm">
              {auth.localPreview
                ? "Yerel önizleme: gerçek mail gönderimi kapalı."
                : auth.replyAvailable
                  ? "Yanıt gönderme bağlantısı hazır."
                  : "Yanıt gönderimi için Resend anahtarını ve alan adı doğrulamasını tamamla."}
            </p>
            <p className="mt-2 text-sm">
              {auth.localPreview
                ? "Yerel önizleme: AI analizi kapalı."
                : auth.aiAvailable
                  ? "AI sınıflandırma ve taslak bağlantısı hazır. Otomatik gönderim kapalı."
                  : "AI bağlantısı hazır değil; mesajlar doğrudan sana bırakılır."}
            </p>
            <button
              disabled={busy}
              className={buttonClass("secondary") + " mt-4 text-sm"}
              onClick={() =>
                void perform(async () => {
                  await api("/logout-all", {});
                  clear();
                })
              }
            >
              Tüm cihazlardan çıkış yap
            </button>
          </section>
        )}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[.14em] text-muted-foreground">
              Biraz daha düzenli
            </p>
            <h1 className="mt-1 text-3xl font-semibold">Gelen kutusu</h1>
          </div>
          <button
            disabled={busy}
            className={buttonClass("secondary") + " text-sm"}
            onClick={() => void loadList()}
          >
            <RefreshCw className="size-4" />
            Yenile
          </button>
        </div>
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-6">
          {[
            ["Toplam", listing.counts.total],
            ["Okunmamış", listing.counts.unread],
            ["Sana kalan", listing.counts.attention],
            ["AI taslağı", listing.counts.aiSuggested],
            ["Çözüldü", listing.counts.resolved],
            ["Spam", listing.counts.spam],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-border bg-background px-4 py-3">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
            </div>
          ))}
        </div>
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-destructive/30 bg-background p-4 text-sm text-destructive"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="mb-4 rounded-xl border border-primary/30 bg-background p-4 text-sm"
          >
            {notice}
          </p>
        )}
        <div className="grid items-start gap-4 lg:grid-cols-[180px_minmax(260px,340px)_minmax(0,1fr)]">
          <nav aria-label="Gelen kutusu filtreleri" className="flex flex-wrap gap-1 lg:flex-col">
            {[
              ["", "Gelen kutusu", Inbox],
              ["unread", "Okunmamış", Mail],
              ["starred", "Yıldızlı", Star],
              ["needs_human", "Bana kalan", UserRound],
              ["ai_suggested", "AI taslakları", Bot],
              ["open", "Açık", MessageSquare],
              ["replied", "Yanıtlandı", Send],
              ["resolved", "Çözüldü", Check],
              ["archived", "Arşiv", Archive],
              ["spam", "Spam", Ban],
            ].map(([value, label, Icon]) => {
              const IconComponent = Icon as typeof Inbox;
              return (
                <button
                  key={String(value)}
                  onClick={() => setFilter(String(value))}
                  className={
                    "flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors " +
                    (filter === value
                      ? "bg-primary/15 font-semibold text-primary"
                      : "text-muted-foreground hover:bg-background")
                  }
                >
                  <IconComponent className="size-4" />
                  {String(label)}
                </button>
              );
            })}
          </nav>
          <section
            aria-label="Mesaj listesi"
            className={
              (selected ? "hidden lg:block " : "") +
              "overflow-hidden rounded-2xl border border-border bg-background"
            }
          >
            <div className="space-y-3 border-b border-border p-4">
              <label className="flex items-center gap-2">
                <Search className="size-4 text-muted-foreground" />
                <input
                  aria-label="Yüklenen mesajlarda ara"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="İsim, e-posta veya konu…"
                  className="min-h-10 min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
              </label>
              <select
                aria-label="Mail adresine göre filtrele"
                value={mailbox}
                onChange={(e) => setMailbox(e.target.value)}
                className={input + " text-sm"}
              >
                <option value="">İki gelen kutusu</option>
                <option>support@kvieta.app</option>
                <option>contact@kvieta.app</option>
              </select>
            </div>
            <div className="max-h-[65vh] overflow-y-auto">
              {visible.map((t) => (
                <button
                  key={t.id}
                  onClick={() => void perform(() => select(t.id))}
                  className={
                    "block w-full border-b border-border p-4 text-left transition-colors hover:bg-surface " +
                    (selected?.thread.id === t.id ? "bg-primary/10" : "")
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2 font-semibold">
                      {!!t.unread && <span className="size-2 shrink-0 rounded-full bg-primary" />}
                      <span className="truncate">{t.name || t.email}</span>
                    </span>
                    {!!t.starred && (
                      <Star className="size-3.5 shrink-0 fill-primary text-primary" />
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm">{t.subject}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{t.email}</p>
                  {t.ai && (
                    <span
                      className={
                        "mt-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium " +
                        (t.ai.classification === "needs_human"
                          ? "bg-destructive/10 text-destructive"
                          : t.ai.classification === "spam"
                            ? "bg-muted text-muted-foreground"
                            : "bg-primary/10 text-primary")
                      }
                    >
                      {t.ai.classification === "needs_human" ? (
                        <UserRound className="size-3" />
                      ) : (
                        <Bot className="size-3" />
                      )}
                      {statusLabel[t.ai.classification] ?? "AI incelemesi"} · %
                      {Math.round(t.ai.confidence * 100)}
                    </span>
                  )}
                  <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span>{statusLabel[t.status]}</span>
                    <time>{date(t.updated_at)}</time>
                  </div>
                </button>
              ))}
              {!visible.length && (
                <p className="p-8 text-center text-sm text-muted-foreground">
                  {search ? "Yüklenen mesajlarda eşleşme yok." : "Burada henüz mesaj yok."}
                </p>
              )}
            </div>
            {listing.next && (
              <button
                onClick={() => void loadList(true)}
                className="w-full p-4 text-sm font-medium text-primary"
              >
                Daha fazla mesaj yükle
              </button>
            )}
          </section>
          <section
            aria-label="Konuşma"
            className={
              (!selected ? "hidden lg:block " : "") +
              "min-w-0 rounded-2xl border border-border bg-background"
            }
          >
            {!selected ? (
              <div className="grid min-h-[440px] place-items-center p-8 text-center">
                <div>
                  <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                    <MessageSquare className="size-7" />
                  </div>
                  <h2 className="mt-5 text-xl font-semibold">Bir konuşma seç.</h2>
                  <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                    Gelen mesajı oku, bir yanıt yaz ve kaldığın yerden devam et.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="border-b border-border p-5">
                  <button
                    onClick={() =>
                      void perform(async () => {
                        await api("/threads/" + selected.thread.id + "/draft", { text: draft });
                        setSelected(null);
                        setDraft("");
                      })
                    }
                    className="mb-4 flex items-center gap-2 text-sm text-primary lg:hidden"
                  >
                    <ArrowLeft className="size-4" />
                    Mesajlara dön
                  </button>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="break-words text-xl font-semibold">
                        {selected.thread.subject}
                      </h2>
                      <p className="mt-2 break-all text-sm text-muted-foreground">
                        {selected.thread.name} · {selected.thread.email}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {selected.thread.mailbox}
                      </p>
                    </div>
                    <button
                      aria-label="Yıldızla"
                      aria-pressed={!!selected.thread.starred}
                      disabled={busy}
                      onClick={() => void update({ starred: !selected.thread.starred })}
                      className="rounded-lg p-2 hover:bg-surface"
                    >
                      <Star
                        className={
                          "size-5 " +
                          (selected.thread.starred
                            ? "fill-primary text-primary"
                            : "text-muted-foreground")
                        }
                      />
                    </button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <select
                      aria-label="Konuşma durumu"
                      disabled={busy}
                      className="min-h-10 rounded-lg border border-border bg-surface px-3 text-sm"
                      value={selected.thread.status}
                      onChange={(e) => void update({ status: e.target.value })}
                    >
                      {["open", "replied", "resolved", "archived", "spam"].map((s) => (
                        <option key={s} value={s}>
                          {statusLabel[s]}
                        </option>
                      ))}
                    </select>
                    <button
                      disabled={busy}
                      onClick={() => void update({ unread: !selected.thread.unread })}
                      className="rounded-lg border border-border px-3 text-sm"
                    >
                      {selected.thread.unread ? "Okundu işaretle" : "Okunmamış işaretle"}
                    </button>
                  </div>
                </div>
                {selected.ai && (
                  <div className="border-b border-border bg-primary/[0.035] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="flex items-center gap-2 text-sm font-semibold">
                          <Bot className="size-4 text-primary" />
                          AI incelemesi
                        </p>
                        <p className="mt-2 text-sm">
                          {statusLabel[selected.ai.classification] ?? selected.ai.classification} ·
                          %{Math.round(selected.ai.confidence * 100)} güven
                        </p>
                      </div>
                      <span className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
                        {selected.ai.state === "applied"
                          ? "Taslağa alındı"
                          : selected.ai.state === "dismissed"
                            ? "Kapatıldı"
                            : "Onay bekliyor"}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {selected.ai.reason || "AI bu mesaj için açıklama üretmedi."}
                    </p>
                    {!!selected.ai.sourceIds.length && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Kaynak: {selected.ai.sourceTitles.join(", ")}
                      </p>
                    )}
                    {selected.ai.suggestedReply && selected.ai.state !== "dismissed" && (
                      <div className="mt-4 rounded-xl border border-border bg-background p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          Önerilen yanıt
                        </p>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
                          {selected.ai.suggestedReply}
                        </p>
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selected.ai.suggestedReply && selected.ai.state !== "dismissed" && (
                        <button
                          disabled={busy}
                          onClick={() => void aiAction("apply")}
                          className={buttonClass("primary") + " text-sm"}
                        >
                          Taslağa al
                        </button>
                      )}
                      {selected.ai.state === "dismissed" ? (
                        <button
                          disabled={busy}
                          onClick={() => void aiAction("restore")}
                          className={buttonClass("secondary") + " text-sm"}
                        >
                          Öneriyi geri aç
                        </button>
                      ) : (
                        <button
                          disabled={busy}
                          onClick={() => void aiAction("dismiss")}
                          className={buttonClass("secondary") + " text-sm"}
                        >
                          AI önerisini kapat
                        </button>
                      )}
                      {auth.aiAvailable && (
                        <button
                          disabled={busy}
                          onClick={() => void analyze()}
                          className="px-3 text-sm text-primary"
                        >
                          Yeniden incele
                        </button>
                      )}
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                      AI hiçbir mesajı kendi başına göndermez. Son metni sen kontrol edip
                      gönderirsin.
                    </p>
                  </div>
                )}
                {!selected.ai &&
                  auth.aiAvailable &&
                  ["support@kvieta.app", "contact@kvieta.app"].includes(
                    selected.thread.mailbox.toLowerCase(),
                  ) && (
                    <div className="border-b border-border bg-primary/[0.035] p-5">
                      <p className="flex items-center gap-2 text-sm font-semibold">
                        <Bot className="size-4 text-primary" />
                        Bu mesaj henüz AI tarafından incelenmemiş.
                      </p>
                      <button
                        disabled={busy}
                        onClick={() => void analyze()}
                        className={buttonClass("secondary") + " mt-3 text-sm"}
                      >
                        Şimdi incele
                      </button>
                    </div>
                  )}
                <div className="max-h-[55vh] space-y-5 overflow-y-auto p-5">
                  {selected.older && (
                    <button
                      className="w-full rounded-lg border border-border p-3 text-sm text-primary"
                      disabled={busy}
                      onClick={() =>
                        void perform(async () => {
                          const previous = await api<Detail>(
                            "/threads/" +
                              selected.thread.id +
                              "?" +
                              new URLSearchParams({
                                before: String(selected.older!.before),
                                beforeId: selected.older!.beforeId,
                              }),
                          );
                          setSelected({
                            ...selected,
                            messages: [...previous.messages, ...selected.messages],
                            older: previous.older ?? null,
                          });
                        })
                      }
                    >
                      Önceki mesajları yükle
                    </button>
                  )}
                  {selected.messages.map((m) => (
                    <article
                      key={m.id}
                      className={
                        "rounded-xl border border-border p-4 " +
                        (m.direction === "outbound" ? "ml-4 bg-primary/5" : "mr-4 bg-surface")
                      }
                    >
                      <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                        <span className="font-semibold">
                          {m.direction === "outbound" ? "Sen" : selected.thread.name} ·{" "}
                          {statusLabel[m.state] ?? m.state}
                        </span>
                        <time>{date(m.created_at)}</time>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">
                        {m.text}
                      </p>
                      {m.attachments.map((a, i) => (
                        <a
                          key={i}
                          href={a.url}
                          className="mt-3 flex items-center gap-2 text-sm text-primary"
                        >
                          <Paperclip className="size-4" />
                          Ekran görüntüsünü indir
                        </a>
                      ))}
                      {m.direction === "outbound" && m.state !== "sent" && (
                        <button
                          disabled={busy || !auth.replyAvailable}
                          onClick={() => void send(m.text, m.id)}
                          className="mt-3 text-sm text-primary underline"
                        >
                          Gönderimi kontrol et / tekrar dene
                        </button>
                      )}
                    </article>
                  ))}
                </div>
                <div className="border-t border-border p-5">
                  <label className="text-sm font-medium" htmlFor="reply">
                    Yanıtın
                  </label>
                  <p className="mt-1 break-all text-xs text-muted-foreground">
                    {selected.thread.mailbox} → {selected.thread.email}
                  </p>
                  <textarea
                    id="reply"
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      setConfirmSend(false);
                      replyId.current = crypto.randomUUID();
                    }}
                    maxLength={20000}
                    rows={5}
                    placeholder="Kısa bir yanıtla başlayabilirsin…"
                    className={input + " mt-3 resize-y text-sm"}
                    disabled={busy}
                  />
                  {!auth.replyAvailable && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {auth.localPreview
                        ? "Yerel önizlemede gerçek mail gönderilmez. Taslağını kaydedebilirsin."
                        : "Yanıtlar için mail servisi bağlantısı henüz tamamlanmadı. Taslaklar kaydedilebilir."}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <button
                      disabled={busy}
                      onClick={() =>
                        void perform(async () => {
                          await api("/threads/" + selected.thread.id + "/draft", { text: draft });
                          setSelected({ ...selected, draft });
                          setNotice("Taslak güvenli şekilde kaydedildi.");
                        })
                      }
                      className={buttonClass("secondary") + " text-sm"}
                    >
                      Taslağı kaydet
                    </button>
                    <button
                      disabled={busy || !auth.replyAvailable || !draft.trim()}
                      onClick={() => setConfirmSend(true)}
                      className={
                        buttonClass("primary") +
                        " text-sm disabled:cursor-not-allowed disabled:opacity-50"
                      }
                    >
                      <Send className="size-4" />
                      Yanıtı gönder
                    </button>
                  </div>
                  {confirmSend && (
                    <div className="mt-4 rounded-xl border border-primary/30 bg-surface p-4">
                      <p className="break-all text-sm">
                        Bu yanıt {selected.thread.email} adresine, {selected.thread.mailbox} adına
                        gönderilecek.
                      </p>
                      <div className="mt-3 flex gap-3">
                        <button
                          disabled={busy}
                          onClick={() => void send()}
                          className={buttonClass("primary") + " text-sm"}
                        >
                          Gönder
                        </button>
                        <button onClick={() => setConfirmSend(false)} className="text-sm">
                          Vazgeç
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
