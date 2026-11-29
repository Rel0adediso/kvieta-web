import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Mail, Send } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useLanguage } from "./language";
import { buttonClass, Card, PageHeader, Section, TextLink } from "./kvieta-ui";

const inputClass =
  "mt-2 min-h-11 w-full rounded-[9px] border border-border-strong bg-background px-3 py-2.5 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40";

export function ContactPage({ kind }: { kind: "support" | "contact" }) {
  const { translate: t, language } = useLanguage();
  const support = kind === "support";
  const contactEmail = support ? "support@kvieta.app" : "contact@kvieta.app";
  const [delivery, setDelivery] = useState({ available: false, loading: true });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [topic, setTopic] = useState(support ? "bug" : "contact");
  const [attachmentName, setAttachmentName] = useState("");
  const attachmentRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const unavailable = () => setDelivery({ available: false, loading: false });
    const timeout = window.setTimeout(() => {
      controller.abort();
      unavailable();
    }, 10000);
    fetch("/api/contact", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("availability");
        return res.json();
      })
      .then((data) => {
        setDelivery({
          available: data?.available === true,
          loading: false,
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) unavailable();
      })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (status === "sent") statusRef.current?.focus();
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("screenshot");
    if (file instanceof File && file.size > 2 * 1024 * 1024) {
      setError(t("Choose an image smaller than 2 MB.", "2 MB’den küçük bir görsel seç."));
      return;
    }
    setStatus("sending");
    setError("");
    try {
      let screenshot;
      if (file instanceof File && file.size) {
        const content = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(",")[1]!);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        screenshot = { content, type: file.type };
      }
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          topic,
          website: data.get("website"),
          language,
          screenshot,
        }),
      });
      if (!res.ok) {
        setError(
          res.status === 429
            ? t(
                "A few messages have already been sent. Please try again in a minute.",
                "Kısa sürede birkaç mesaj gönderildi. Bir dakika sonra tekrar deneyebilirsin.",
              )
            : t(
                "Your message could not be sent. Your text is still here; please try again.",
                "Mesajın gönderilemedi. Yazdıkların burada duruyor; tekrar deneyebilirsin.",
              ),
        );
        setStatus("error");
        return;
      }
      setStatus("sent");
      form.reset();
      setAttachmentName("");
    } catch {
      setError(
        t(
          "Connection interrupted. Your message has been kept here so you can try again.",
          "Bağlantı kesildi. Tekrar deneyebilmen için mesajın burada duruyor.",
        ),
      );
      setStatus("error");
    }
  }

  return (
    <main id="main" className="interior-page contact-page">
      <PageHeader
        eyebrow={support ? t("Support", "Destek") : t("Contact", "İletişim")}
        title={
          support
            ? t("How can I help?", "Nasıl yardımcı olabilirim?")
            : t("Say hello.", "Bir merhaba de.")
        }
        intro={
          support
            ? t(
                "Something went wrong, or have an idea? Tell me in your own words. A short message is enough.",
                "Bir sorun mu yaşadın, yoksa bir fikrin mi var? Kendi sözlerinle anlat. Kısa bir mesaj yeterli.",
              )
            : t(
                "A question, collaboration or just a hello — I'd love to hear from you.",
                "Bir soru, iş birliği veya sadece bir merhaba; senden haber almak güzel olur.",
              )
        }
      />
      <Section>
        <div className="mx-auto grid max-w-5xl items-start gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(240px,1fr)] lg:gap-14">
          <Card>
            {status === "sent" ? (
              <div
                ref={statusRef}
                tabIndex={-1}
                role="status"
                className="py-12 text-center outline-none"
              >
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary">
                  <Check aria-hidden="true" className="size-6" />
                </span>
                <h2 className="mt-5 text-2xl font-semibold">
                  {t("Thanks for getting in touch.", "Yazdığın için teşekkürler.")}
                </h2>
                <p className="mt-3 text-muted-foreground">
                  {t(
                    "Your message has been sent. I'll reply to the email address you provided when I can.",
                    "Mesajın gönderildi. Fırsat bulduğumda verdiğin e-posta adresine yanıt vereceğim.",
                  )}
                </p>
                <button
                  className={buttonClass("secondary") + " mt-6"}
                  onClick={() => setStatus("idle")}
                >
                  {t("Send another message", "Başka bir mesaj yaz")}
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-5">
                <h2 className="text-xl font-semibold">{t("Send a message", "Mesaj gönder")}</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-medium">
                    {t("Name", "Adın")}
                    <input
                      name="name"
                      autoComplete="name"
                      required
                      maxLength={80}
                      className={inputClass}
                      placeholder={t("Your name", "Adın")}
                    />
                  </label>
                  <label className="text-sm font-medium">
                    {t("Email", "E-posta")}
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={254}
                      className={inputClass}
                      placeholder="you@example.com"
                    />
                  </label>
                </div>
                <label className="block text-sm font-medium">
                  {t("What is it about?", "Ne hakkında?")}
                  <select
                    name="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className={inputClass}
                  >
                    <option value="bug">{t("Report a problem", "Bir sorun bildir")}</option>
                    <option value="idea">{t("Suggest an idea", "Bir fikir öner")}</option>
                    <option value="help">{t("Ask for help", "Yardım iste")}</option>
                    <option value="contact">{t("Say hello / Other", "Merhaba / Diğer")}</option>
                  </select>
                </label>
                <label className="block text-sm font-medium">
                  {t("Message", "Mesajın")}
                  <textarea
                    name="message"
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={6}
                    className={inputClass + " resize-y"}
                    placeholder={
                      topic === "bug"
                        ? t(
                            "What happened? What were you trying to do?",
                            "Ne oldu? Ne yapmaya çalışıyordun?",
                          )
                        : t("What would you like to share?", "Neler paylaşmak istersin?")
                    }
                  />
                </label>
                <label className="block text-sm font-medium">
                  {t("Screenshot (optional)", "Ekran görüntüsü (isteğe bağlı)")}
                  <input
                    type="file"
                    name="screenshot"
                    accept="image/png,image/jpeg,image/webp"
                    ref={attachmentRef}
                    onChange={(event) => setAttachmentName(event.target.files?.[0]?.name ?? "")}
                    className="peer sr-only"
                    aria-describedby="screenshot-help"
                  />
                  <span className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 rounded-[9px] border border-border-strong bg-background px-3 py-2.5 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40">
                    <span className="shrink-0 text-primary">{t("Choose image", "Görsel seç")}</span>
                    <span className="min-w-0 truncate text-muted-foreground">
                      {attachmentName || t("No image selected", "Görsel seçilmedi")}
                    </span>
                  </span>
                  <span id="screenshot-help" className="mt-2 block text-sm text-muted-foreground">
                    {t(
                      "PNG, JPG or WebP, up to 2 MB. Check that the image contains no private information.",
                      "PNG, JPG veya WebP, en fazla 2 MB. Görselde özel bilgi bulunmadığını kontrol et.",
                    )}
                  </span>
                </label>
                {attachmentName && (
                  <button
                    type="button"
                    className="text-sm text-primary underline underline-offset-4"
                    onClick={() => {
                      if (attachmentRef.current) attachmentRef.current.value = "";
                      setAttachmentName("");
                    }}
                  >
                    {t("Remove image", "Görseli kaldır")}
                  </button>
                )}
                <div hidden aria-hidden="true">
                  <label>
                    Website
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <p className="text-sm text-muted-foreground">
                  {t(
                    "Your message and email are used to reply to you. Please leave out passwords and recovery codes.",
                    "Mesajın ve e-posta adresin sana yanıt vermek için kullanılır. Şifre veya kurtarma kodu ekleme.",
                  )}{" "}
                  <Link to="/privacy" className="text-primary underline underline-offset-4">
                    {t("Privacy", "Gizlilik")}
                  </Link>
                </p>
                {support && (
                  <p className="text-sm text-muted-foreground">
                    {t(
                      "Support messages may be classified by AI and may receive an AI-prepared draft. A human reviews the draft before it is sent.",
                      "Destek mesajları AI tarafından sınıflandırılabilir ve AI tarafından bir yanıt taslağı hazırlanabilir. Taslak gönderilmeden önce bir insan tarafından incelenir.",
                    )}
                  </p>
                )}
                {delivery.loading && (
                  <p role="status" className="text-sm text-muted-foreground">
                    {t("Preparing the form…", "Form hazırlanıyor…")}
                  </p>
                )}
                {!delivery.loading && !delivery.available && (
                  <p role="status" className="text-sm text-muted-foreground">
                    {t(
                      "The form is not available yet. You can contact me using the email link on this page.",
                      "Form henüz kullanıma açık değil. Bu sayfadaki e-posta bağlantısından bana ulaşabilirsin.",
                    )}
                  </p>
                )}
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={!delivery.available || status === "sending"}
                  className={
                    buttonClass("primary") +
                    " w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-50"
                  }
                >
                  <Send aria-hidden="true" className="size-4" />
                  {delivery.loading
                    ? t("Preparing…", "Hazırlanıyor…")
                    : status === "sending"
                      ? t("Sending…", "Gönderiliyor…")
                      : t("Send message", "Mesajı gönder")}
                </button>
              </form>
            )}
          </Card>
          <aside className="space-y-9 pt-1">
            <section>
              <Mail aria-hidden="true" className="mb-3 size-5 text-primary" />
              <h2 className="text-lg font-semibold">
                {t("Prefer email?", "E-posta mı tercih edersin?")}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t(
                  "You can write directly, and attach a screenshot if it helps.",
                  "Doğrudan yazabilir, yardımcı olacaksa ekran görüntüsü ekleyebilirsin.",
                )}
              </p>
              <a
                className="mt-3 inline-block break-all font-medium text-primary underline-offset-4 hover:underline"
                href={`mailto:${contactEmail}`}
              >
                {contactEmail}
              </a>
            </section>
            <section className="border-t border-border pt-6">
              <h2 className="text-lg font-semibold">{t("A quick answer", "Hızlı bir yanıt")}</h2>
              <p className="mt-2 text-muted-foreground">
                {t(
                  "The FAQ may already have what you need.",
                  "Aradığın yanıt sık sorulan sorularda olabilir.",
                )}
              </p>
              <div className="mt-3">
                <TextLink to="/faq">
                  {t("Frequently asked questions", "Sık sorulan sorular")}
                </TextLink>
              </div>
            </section>
            <section className="border-t border-border pt-6">
              <TextLink to={support ? "/contact" : "/support"}>
                {support
                  ? t("Contact me", "Benimle iletişime geç")
                  : t("Need help with Kvieta?", "Kvieta için yardım mı gerekiyor?")}
              </TextLink>
              <p className="mt-2 text-sm text-muted-foreground">
                {t(
                  "Kvieta is an independent project. Replies may take a little time.",
                  "Kvieta bağımsız bir proje. Yanıt vermem biraz zaman alabilir.",
                )}
              </p>
            </section>
          </aside>
        </div>
      </Section>
    </main>
  );
}
