import { releaseConfig, mobileReleaseConfig, links } from "@/lib/site";
import { absoluteUrl, pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  BarChart3,
  CalendarRange,
  Check,
  Download,
  ExternalLink,
  Fingerprint,
  ListChecks,
  LockKeyhole,
  Repeat,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Timer,
} from "lucide-react";

import { HomeContents } from "@/components/home-contents";
import { DashboardMock } from "@/components/dashboard-mock";
import { useLanguage } from "@/components/language";
import {
  buttonClass,
  Card,
  DownloadButton,
  Eyebrow,
  Section,
  StatusPill,
  TextLink,
} from "@/components/kvieta-ui";
import { faqs, homeFaqIds } from "@/content/faq";
import { modes } from "@/content/modes";

export const Route = createFileRoute("/")({
  head: () => {
    const url = absoluteUrl("/");

    return {
      ...pageHead({
        title: "Kvieta — Screen Time Tracker for Windows",
        description:
          "Kvieta is a free, open-source Windows app to track screen time, set app limits and start focus sessions. Your usage history stays on your device.",
        path: "/",
      }),
      scripts: url
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "Kvieta",
                alternateName: new URL(url).hostname,
                url,
              }),
            },
          ]
        : [],
    };
  },
  component: Home,
});

function getStories(t: (english: string, turkish: string) => string) {
  return [
    {
      icon: BarChart3,
      title: t("See your day and week", "Gününü ve haftanı gör"),
      body: t(
        "Today shows measured usage, remaining time and the next plan. Applications groups your usage by app and category. Seven-day insights and ninety days of local history help you read the broader pattern.",
        "Bugün, ölçülen kullanımı, kalan zamanı ve sıradaki planı gösterir. Uygulamalar, kullanımı uygulamaya ve kategoriye göre gruplar. Yedi günlük içgörüler ve doksan günlük yerel geçmiş, geniş resmi görmene yardımcı olur.",
      ),
      points: [
        t("Today dashboard", "Bugün panosu"),
        t("Weekly totals and daily averages", "Haftalık toplamlar ve günlük ortalamalar"),
        t("Day comparison", "Gün karşılaştırması"),
      ],
    },
    {
      icon: CalendarRange,
      title: t("Create schedules, limits and breaks", "Programlar, limitler ve molalar oluştur"),
      body: t(
        "A weekly schedule says when computer time is planned. A daily limit says how much. Controlled breaks and calm wrap-up actions make the endings predictable instead of abrupt.",
        "Haftalık program bilgisayar zamanının ne zaman planlandığını söyler. Günlük limit ne kadar olduğunu belirler. Kontrollü molalar ve sakin kapanış eylemleri, bitişleri ani yerine öngörülebilir yapar.",
      ),
      points: [
        t("Weekly schedules", "Haftalık programlar"),
        t("Daily time limits", "Günlük zaman limitleri"),
        t("Temporary allowances", "Geçici izinler"),
      ],
    },
    {
      icon: ListChecks,
      title: t("Set rules for individual applications", "Uygulamalar için ayrı kurallar belirle"),
      body: t(
        "Not every application needs the same boundary. Each one can be unrestricted, limited, blocked, or available only while a plan allows it — and rules can be created straight from what you see in usage.",
        "Her uygulama aynı sınıra ihtiyaç duymaz. Her biri sınırsız, limitli, engelli veya yalnızca plan izin verdiğinde kullanılabilir olabilir; kuralları doğrudan kullanım görünümünden oluşturabilirsin.",
      ),
      points: [
        t("Blocked, limited, unrestricted", "Engelli, limitli, sınırsız"),
        t("Plan-only access", "Yalnızca planlı erişim"),
        t("Rules from usage", "Kullanımdan kurallar"),
      ],
    },
    {
      icon: Timer,
      title: t("Start a Quick Focus session", "Hızlı Odak oturumu başlat"),
      body: t(
        "Focus should start in one step. Choose a custom length or repeat your last session, block the applications that pull attention away, and let the wrap-up actions bring it to a calm close.",
        "Odak tek adımda başlamalıdır. Özel bir süre seç veya son oturumunu tekrarla, dikkatini dağıtan uygulamaları engelle ve kapanış eylemlerinin sakin bir bitiş sağlamasına izin ver.",
      ),
      points: [
        t("Custom Quick Focus", "Özel Hızlı Odak"),
        t("Repeat last focus", "Son odağı tekrarla"),
        t("Blocking during focus", "Odak sırasında engelleme"),
      ],
    },
    {
      icon: Repeat,
      title: t("Build a sustainable rhythm", "Sürdürülebilir bir ritim kur"),
      body: t(
        "The local Rhythm Streak counts continuity, and rest days count with it. Milestones and Rhythm Protectors keep an imperfect week from erasing a good month.",
        "Yerel Ritim Serisi sürekliliği sayar ve dinlenme günleri de buna dahildir. Kilometre taşları ve Ritim Koruyucuları, kusurlu bir haftanın iyi bir ayı silmesini engeller.",
      ),
      points: [
        t("Rhythm Streak", "Ritim Serisi"),
        t("Rest days and milestones", "Dinlenme günleri ve kilometre taşları"),
        t("Weekly image cards", "Haftalık görsel kartlar"),
      ],
    },
  ];
}

function localizedFaq(id: string, fallback: string) {
  const answers: Record<string, string> = {
    "what-is-kvieta":
      "Kvieta, ekran süresini anlamak ve yönetmek için bir Windows masaüstü uygulamasıdır. Zamanının nasıl geçtiğini gösterir; programlar, limitler, molalar ve odak oturumları planlamana yardımcı olur ve bu bilgileri kendi cihazında tutar.",
    account:
      "Hayır. Kvieta bir Kvieta hesabı, abonelik veya bulut hizmeti gerektirmez. Yükleyip kullanmaya başlayabilirsin.",
    "data-storage":
      "Planlar, kurallar, kullanım geçmişi, kimlik bilgileri, kurtarma verileri ve tanılama bilgileri varsayılan olarak Windows cihazında kalır. Kullanım geçmişi bir Kvieta hizmetine gönderilmez.",
    platform:
      "Kvieta, Windows x64 için geliştirilmiş bir masaüstü uygulamasıdır. Ayrıca oturumları uzaktan duraklatmak, kullanımı takip etmek ve ek süre isteklerini onaylamak için Android tabanlı Kvieta Mobil eşlikçi uygulamasına sahiptir.",
    "insights-blocking":
      "Hayır. Insights modu, alışkanlıklarını anlaman için yalnızca yapılandırılmış uygulama kullanımını yerel olarak kaydeder. Hiçbir şey engellenmez veya sınırlandırılmaz.",
    "personal-vs-family":
      "Personal modu kendi bilgisayarındaki rutinin içindir: sınırları sen belirlersin ve düzenleyebilirsin. Family modu, PIN'in bir yönetici hesabında tutulduğu ve Kvieta Guardian hizmetinin politikayı koruduğu standart Windows hesabındaki aile üyesi içindir.",
    "phone-companion":
      "Kvieta Mobil, Windows bilgisayarınızla yerel Wi-Fi ağı üzerinden veya uçtan uca şifreli güvenli röle ile iletişim kurar. Windows uygulamasının isteğe bağlı bir eşlikçisidir; verileriniz ve koruma politikalarınız bilgisayarınızda kalır, bulut hesabı gerekmez.",
    updates:
      `Kvieta ${releaseConfig.version} Windows x64 için kararlı sürümdür. Hazır masaüstü güncellemeleri sonraki açılışta kurulur. Guardian değişirse uygulama en güncel Setup için bağlantı gösterir.`,
    smartscreen:
      "Topluluk paketi kasıtlı olarak imzasızdır, bu nedenle Windows 'Bilinmeyen yayımcı' uyarısı gösterebilir. Çalıştırmadan önce Setup EXE dosyasını yayın sayfasındaki SHA-256 dosyasıyla doğrulayabilirsin. Windows güvenlik özelliklerini kapatma.",
    support:
      "Yardım istemek, hata bildirmek veya bir fikir önermek için destek sayfasından başlayabilirsin. Bilinen davranışlar için rehbere ve sürüm notlarına da göz atabilirsin.",
  };
  return answers[id] ?? fallback;
}

function localizedFaqQuestion(id: string, fallback: string) {
  const questions: Record<string, string> = {
    "what-is-kvieta": "Kvieta nedir?",
    account: "Bir hesaba ihtiyacım var mı?",
    "data-storage": "Verilerim nerede saklanır?",
    platform: "Kvieta hangi platformları destekliyor?",
    "insights-blocking": "Insights modu uygulamaları engeller mi?",
    "personal-vs-family": "Personal ve Family modları arasındaki fark nedir?",
    "phone-companion": "Kvieta Mobil telefon eşlikçisi nasıl çalışır?",
    updates: "Kvieta güncellemeleri nasıl çalışır?",
    smartscreen: "Windows SmartScreen neden uyarı gösterebilir?",
    support: "Nasıl destek alabilirim?",
  };
  return questions[id] ?? fallback;
}

function Home() {
  const { translate: t, language } = useLanguage();
  const displayedModes = modes.map((mode) => {
    const turkish = {
      insights: {
        who: "Alışkanlıklarını kısıtlama olmadan anlamak isteyenler.",
        provides:
          "Yapılandırılmış uygulama kullanımının yerel kaydı, yedi günlük içgörüler ve doksan günlük geçmiş.",
        restrictions: "Hiçbir kısıtlama uygulanmaz.",
      },
      personal: {
        who: "Kendi bilgisayarında kendi rutinini kurmak isteyenler.",
        provides:
          "Haftalık programlar, günlük limitler, kontrollü molalar, odak oturumları, geçici izinler ve isteğe bağlı kişisel koruma.",
        restrictions:
          "Esnek veya korumalı kişisel kullanımı seçebilirsin. Korumalı değişiklikler yetkilendirme ve gecikme gereksinimlerini korur.",
      },
      family: {
        who: "Ayrı bir yönetici hesabından yönetilen standart Windows hesabındaki aile üyesi.",
        provides: "Yönetici PIN'i, korumalı politika depolaması ve Kvieta Guardian hizmeti.",
        restrictions:
          "Kısıtlamalar uygulanır ve standart hesaptaki gündelik değişikliklere karşı korunur.",
      },
    }[mode.id];
    return language === "tr" ? { ...mode, ...turkish } : mode;
  });
  const homeFaqs = homeFaqIds
    .map((id) => faqs.find((f) => f.id === id))
    .filter((f): f is (typeof faqs)[number] => Boolean(f));

  return (
    <main id="main" className="home-page">
      {/* Hero */}
      <section className="kvieta-hero relative isolate overflow-hidden border-b border-border">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-glow hero-glow--one" aria-hidden="true" />
        <div className="hero-glow hero-glow--two" aria-hidden="true" />
        <div className="hero-enter shell relative grid min-h-[calc(100svh-4rem)] gap-14 py-16 lg:grid-cols-[minmax(0,0.88fr)_minmax(520px,1.12fr)] lg:items-center lg:gap-10 lg:py-20">
          <div className="relative z-10">
            <Link
              to="/download"
              className="hero-release-pill group transition-all duration-150 hover:border-primary/50 hover:bg-surface-raised"
            >
              <span className="hero-release-dot" aria-hidden="true" />
              {t(
                `${releaseConfig.version} & Mobile ${mobileReleaseConfig.version} ready`,
                `${releaseConfig.version} ve Mobil ${mobileReleaseConfig.version} hazır`,
              )}
              <Sparkles aria-hidden="true" className="size-3.5 text-primary" />
            </Link>
            <h1 className="mt-6 max-w-[11ch] text-[clamp(3.2rem,7vw,6.2rem)] leading-[0.91] font-semibold tracking-[-0.06em]">
              {t("Make time feel ", "Zamanı ")}
              <span className="hero-accent">{t("like yours.", "kendine ait hisset.")}</span>
            </h1>
            <p className="mt-7 max-w-[54ch] text-[1.08rem] leading-relaxed text-muted-foreground md:text-[1.15rem]">
              {t(
                "Kvieta helps you track screen time on Windows and build a routine that works for you. Set app limits, schedule breaks and start focus sessions. Your usage history stays on your device.",
                "Kvieta, Windows'ta ekran süreni takip etmene ve sana uyan bir rutin kurmana yardımcı olur. Uygulama sınırları belirle, molalar planla ve odak oturumları başlat. Kullanım geçmişin cihazında kalır.",
              )}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <DownloadButton size="lg" />
              <Link to="/how-it-works" className={buttonClass("secondary", "lg")}>
                {t("See how it works", "Nasıl çalıştığını gör")}
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[0.86rem] text-muted-foreground">
              {[
                t("No account", "Hesap yok"),
                t("Stays on your device", "Cihazında kalır"),
                t("Open source", "Açık kaynak"),
              ].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check aria-hidden="true" className="size-3.5 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
            <a className="hero-scroll-cue mt-10" href="#home-contents" onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              const summary = document.getElementById("home-contents");
              const contents = summary?.closest("details");
              if (contents) contents.open = true;
              summary?.focus({ preventScroll: true });
            }}>
              <ArrowDown aria-hidden="true" className="size-4" />
              {t("Browse this page", "Sayfadaki bölümlere göz at")}
            </a>
          </div>

          <div className="hero-stage relative">
            <div className="hero-orbit" aria-hidden="true" />
            <div className="hero-window">
              <DashboardMock />
            </div>
            <div className="hero-float hero-float--focus">
              <span className="hero-float-icon">
                <Timer aria-hidden="true" className="size-4" />
              </span>
              <span>
                <strong>{t("Focus ready", "Odak hazır")}</strong>
                <small>{t("45 calm minutes", "45 sakin dakika")}</small>
              </span>
            </div>
            <div className="hero-float hero-float--privacy">
              <LockKeyhole aria-hidden="true" className="size-4" />
              {t("Local only", "Yalnızca yerel")}
            </div>
          </div>
        </div>
        <div
          className="hero-rhythm shell relative"
          aria-label={t("Kvieta principles", "Kvieta ilkeleri")}
        >
          <span>
            <strong>01</strong>
            {t("Notice", "Fark et")}
          </span>
          <i aria-hidden="true" />
          <span>
            <strong>02</strong>
            {t("Choose", "Seç")}
          </span>
          <i aria-hidden="true" />
          <span>
            <strong>03</strong>
            {t("Breathe", "Nefes al")}
          </span>
        </div>
      </section>
      <HomeContents />

      {/* Approach */}
      <Section className="kvieta-approach" labelledBy="approach-heading">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
          <div className="lg:sticky lg:top-36 lg:self-start">
            <Eyebrow>{t("A gentler system", "Daha nazik bir sistem")}</Eyebrow>
            <h2 id="approach-heading" tabIndex={-1} className="text-[clamp(1.6rem,3.4vw,2.2rem)] font-semibold">
              {t("Less pressure. More clarity.", "Daha az baskı. Daha çok netlik.")}
            </h2>
            <p className="mt-4 max-w-[58ch] text-muted-foreground">
              {t(
                "Kvieta makes computer time visible, then helps you decide what to do about it. It does not grade your day or turn your habits into a scoreboard. The boundaries are yours, and they are meant to be adjusted as life changes.",
                "Kvieta bilgisayar zamanını görünür kılar, ardından onunla ne yapacağına karar vermene yardımcı olur. Gününü puanlamaz veya alışkanlıklarını bir skor tablosuna çevirmez. Sınırlar sana aittir; hayat değiştikçe düzenlenmek içindir.",
              )}
            </p>
          </div>
          <ul className="approach-bento grid gap-4 sm:grid-cols-2">
            {[
              {
                number: "01",
                title: t("Notice your pattern", "Düzenini fark et"),
                body: t(
                  "Local history shows where the hours actually collect.",
                  "Yerel geçmiş, saatlerin gerçekte nerede toplandığını gösterir.",
                ),
              },
              {
                number: "02",
                title: t("Choose boundaries that fit your day", "Gününe uyan sınırları seç"),
                body: t(
                  "Plans, limits and rules you can change whenever the day changes.",
                  "Gün değiştiğinde değiştirebileceğin planlar, limitler ve kurallar.",
                ),
              },
              {
                number: "03",
                title: t("Leave room for rest", "Dinlenmeye yer aç"),
                body: t(
                  "Rest is part of the rhythm, not a gap in it.",
                  "Dinlenme ritmin bir parçasıdır, eksikliği değil.",
                ),
              },
            ].map((item) => (
              <li key={item.title} className="approach-card">
                <span className="approach-number">{item.number}</span>
                <div>
                  <h3 className="text-[1.15rem] font-semibold">{item.title}</h3>
                  <p className="mt-2 max-w-[36ch] text-[0.95rem] text-muted-foreground">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Modes */}
      <Section className="kvieta-modes border-y border-border" labelledBy="modes-heading">
        <div className="grid gap-4 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-end">
          <div>
            <Eyebrow>{t("Choose your pace", "Kendi temponu seç")}</Eyebrow>
            <h2
              id="modes-heading"
              tabIndex={-1}
              className="mt-2 text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.02] font-semibold"
            >
              {t("Three ways to use Kvieta", "Kvieta'yı kullanmanın üç yolu")}
            </h2>
          </div>
          <p className="max-w-[58ch] text-muted-foreground md:justify-self-end">
            {t(
              "Start where you are. Insights applies no restrictions at all, and you can move to another mode whenever it makes sense.",
              "Bulunduğun yerden başla. Insights hiçbir kısıtlama uygulamaz; uygun olduğunda başka bir moda geçebilirsin.",
            )}
          </p>
        </div>
        <ul className="mt-8 grid gap-5 lg:grid-cols-3">
          {displayedModes.map((mode, index) => (
            <li key={mode.id}>
              <Card className={`mode-card mode-card--${mode.id} flex h-full flex-col`}>
                <div className="mode-card-topline">
                  <span>0{index + 1}</span>
                  <span>
                    {index === 0 ? t("No limits", "Limitsiz") : t("Boundaries", "Sınırlar")}
                  </span>
                </div>
                <h3 className="mt-8 text-[1.5rem] font-semibold">{mode.name}</h3>
                <dl className="mt-4 space-y-3 text-[0.95rem]">
                  <div>
                    <dt className="text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      {t("Who it is for", "Kimler için")}
                    </dt>
                    <dd className="mt-1 text-muted-foreground">{mode.who}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      {t("What it provides", "Neler sunar")}
                    </dt>
                    <dd className="mt-1 text-muted-foreground">{mode.provides}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      {t("Restrictions", "Kısıtlamalar")}
                    </dt>
                    <dd className="mt-1 text-muted-foreground">{mode.restrictions}</dd>
                  </div>
                </dl>
                <div className="mt-5 pt-1">
                  <TextLink to="/features">{t("Learn more", "Daha fazlasını öğren")}</TextLink>
                </div>
              </Card>
            </li>
          ))}
        </ul>
        <div className="modes-footnote mt-7 flex flex-wrap items-center gap-3">
          <Link to="/features" className={buttonClass("secondary")}>
            {t("Start without restrictions", "Kısıtlama olmadan başla")}
          </Link>
          <span className="text-[0.9rem] text-muted-foreground">
            {t(
              "Insights mode records usage locally and blocks nothing.",
              "Insights modu kullanımı yerel olarak kaydeder ve hiçbir şeyi engellemez.",
            )}
          </span>
        </div>
      </Section>

      {/* Feature stories */}
      <Section className="kvieta-stories" labelledBy="stories-heading">
        <div className="mb-12 max-w-3xl md:mb-20">
          <Eyebrow>{t("Built around real days", "Gerçek günler için")}</Eyebrow>
          <h2
            id="stories-heading" tabIndex={-1}
            className="mt-2 text-[clamp(2.1rem,5vw,4rem)] leading-[1] font-semibold"
          >
            {t(
              "A calmer way to see, plan and focus.",
              "Görmenin, planlamanın ve odaklanmanın daha sakin yolu.",
            )}
          </h2>
        </div>
        <div className="space-y-16 md:space-y-28">
          {getStories(t).map((story, i) => (
            <article
              key={story.title}
              className="story-row grid items-center gap-8 md:grid-cols-2 md:gap-14"
            >
              <div className={i % 2 === 1 ? "md:order-2" : undefined}>
                <div className="story-index">0{i + 1}</div>
                <span className="story-icon mt-6 inline-grid size-11 place-items-center rounded-[12px] border border-border bg-surface text-primary">
                  <story.icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-5 text-[clamp(1.55rem,3vw,2.25rem)] leading-tight font-semibold">
                  {story.title}
                </h3>
                <p className="mt-3 max-w-[56ch] text-muted-foreground">{story.body}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {story.points.map((p) => (
                    <li
                      key={p}
                      className="rounded-full border border-border bg-surface px-3 py-1 text-[0.85rem] text-muted-foreground"
                    >
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div
                className={`story-visual rounded-[24px] border border-border bg-surface-raised p-5 shadow-soft ${
                  i % 2 === 1 ? "md:order-1" : ""
                }`}
              >
                <StoryVisual index={i} />
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* Kvieta Mobil Companion */}
      <Section className="kvieta-companion border-t border-border bg-surface/50" labelledBy="mobile-heading">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16 lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1 text-[0.82rem] font-semibold uppercase tracking-[0.1em] text-primary">
              <Smartphone aria-hidden="true" className="size-3.5" />
              {t("Mobile Companion", "Mobil Eşlikçi")} · {mobileReleaseConfig.version}
            </div>
            <h2
              id="mobile-heading" tabIndex={-1}
              className="mt-4 text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.02] font-semibold"
            >
              {t("Your PC's calm companion in your pocket.", "Masaüstünün cebinizdeki sakin eşlikçisi.")}
            </h2>
            <p className="mt-4 max-w-[56ch] text-[1.02rem] leading-relaxed text-muted-foreground">
              {t(
                "Kvieta Mobil is the native Android companion for your Windows computer. Step away with confidence: lock or pause your PC session, approve extra-time requests using your fingerprint or PIN, and check today's remaining time from anywhere in your home.",
                "Kvieta Mobil, Windows bilgisayarınız için geliştirilmiş yerel Android eşlikçisidir. Masadan güvenle ayrılın: bilgisayarınızı uzaktan kilitleyin veya mola moduna alın, ek süre isteklerini telefonunuzdan parmak izi ya da PIN ile onaylayın ve kalan süreyi cebinizden izleyin.",
              )}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/download"
                  hash="android"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] bg-primary px-5 py-3 font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary-hover"
              >
                <Download aria-hidden="true" className="size-4" />
                {t("Download Kvieta Mobil (APK)", "Kvieta Mobil İndir (APK)")}
              </Link>
              <a
                href={links.mobileRepo}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] border border-border-strong bg-surface-raised px-5 py-3 font-medium text-foreground transition-colors duration-150 hover:bg-surface-hover"
              >
                {t("View on GitHub", "GitHub'da İncele")}
                <ExternalLink aria-hidden="true" className="size-4" />
              </a>
            </div>
            <p className="mt-4 text-[0.88rem] text-muted-foreground">
              {t(
                "Works alongside Kvieta for Windows. Screen time rules and guardian security run on your PC.",
                "Windows için Kvieta ile birlikte çalışır. Ekran kuralları ve guardian koruması bilgisayarınızda yürütülür.",
              )}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: LockKeyhole,
                title: t("Remote lock & pause", "Uzaktan kilit & mola"),
                desc: t(
                  "Lock the PC screen or trigger a rest break with one tap when you step away from your desk.",
                  "Masadan ayrıldığınızda bilgisayar ekranını tek dokunuşla kilitleyin veya sakin bir mola başlatın.",
                ),
              },
              {
                icon: Fingerprint,
                title: t("Biometric or PIN approval", "Biyometrik veya PIN onayı"),
                desc: t(
                  "Approve or decline time extensions using your phone's fingerprint sensor or your computer PIN.",
                  "Gelen ek süre taleplerini telefonunuzun parmak izi okuyucusuyla ya da bilgisayar PIN'inizle onaylayın.",
                ),
              },
              {
                icon: BarChart3,
                title: t("Live session observation", "Canlı oturum takibi"),
                desc: t(
                  "Glance at today's remaining minutes, active focus mode, and categorized application usage.",
                  "Bugünün kalan dakikalarını, aktif odak durumunu ve kategori bazlı kullanımını anında görün.",
                ),
              },
              {
                icon: ShieldCheck,
                title: t("Local & encrypted pairing", "Yerel ve şifreli eşleşme"),
                desc: t(
                  "Pairs in seconds with a desktop QR scan over Wi-Fi or secure relay. No account, no cloud logging.",
                  "Masaüstündeki QR kodu okutarak Wi-Fi veya güvenli röleyle bağlanın. Bulut hesabı ve loglama yok.",
                ),
              },
            ].map((feature) => (
              <Card key={feature.title} className="p-5">
                <span className="inline-grid size-10 place-items-center rounded-[10px] border border-border bg-surface text-primary">
                  <feature.icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-4 text-[1.05rem] font-semibold">{feature.title}</h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-muted-foreground">
                  {feature.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </Section>

      {/* Privacy */}
      <Section className="border-y border-border bg-surface" labelledBy="privacy-heading">
        <div className="privacy-panel grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div>
            <span className="privacy-icon inline-grid size-12 place-items-center rounded-[14px]">
              <ShieldCheck aria-hidden="true" className="size-6" />
            </span>
            <h2
              id="privacy-heading" tabIndex={-1}
              className="mt-6 max-w-[14ch] text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.02] font-semibold"
            >
              {t(
                "Your day is yours. Your data should be too.",
                "Günün sana ait. Verilerin de öyle olmalı.",
              )}
            </h2>
            <p className="mt-4 max-w-[56ch] text-muted-foreground">
              {t(
                "Kvieta is local-first by design. There is nothing to sign up for, and your usage history is not sent to a Kvieta service.",
                "Kvieta tasarımı gereği yerel önceliklidir. Kaydolacak bir şey yoktur ve kullanım geçmişin Kvieta hizmetine gönderilmez.",
              )}
            </p>
            <div className="mt-5">
              <TextLink to="/privacy">
                {t("Read the privacy page", "Gizlilik sayfasını oku")}
              </TextLink>
            </div>
          </div>
          <ul className="privacy-list grid gap-3">
            {[
              t("No Kvieta account is required.", "Kvieta hesabı gerekmez."),
              t(
                "Usage history is not sent to a Kvieta service.",
                "Kullanım geçmişi bir Kvieta hizmetine gönderilmez.",
              ),
              t(
                "Plans, rules, history and recovery data stay on the device.",
                "Planlar, kurallar, geçmiş ve kurtarma verileri cihazda kalır.",
              ),
              t(
                "The optional phone companion currently works through the local network.",
                "İsteğe bağlı telefon eşlikçisi şu anda yerel ağ üzerinden çalışır.",
              ),
            ].map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-[14px] px-4 py-3.5 text-[0.97rem]"
              >
                <Check aria-hidden="true" className="mt-1 size-4 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* How it works */}
      <Section className="kvieta-how" labelledBy="how-heading">
        <div className="text-center">
          <Eyebrow>{t("From download to rhythm", "İndirmeden ritme")}</Eyebrow>
          <h2 id="how-heading" tabIndex={-1} className="mt-2 text-[clamp(2rem,4.5vw,3.4rem)] font-semibold">
            {t("Three steps. No ceremony.", "Üç adım. Gereksiz uğraş yok.")}
          </h2>
        </div>
        <ol className="how-steps mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              t: t("Download the Windows application", "Windows uygulamasını indir"),
              d: t(
                `Install the ${releaseConfig.version}. No account or sign-in required.`,
                `${releaseConfig.version} sürümünü yükle. Hesap ve oturum açma gerekmez.`,
              ),
            },
            {
              t: t("Choose a usage mode and template", "Bir kullanım modu ve şablon seç"),
              d: t(
                "Insights, Personal or Family, plus one of five editable starting templates.",
                "Insights, Personal veya Family modlarından biri ile düzenlenebilir beş başlangıç şablonundan biri.",
              ),
            },
            {
              t: t("Review and adjust over time", "Zamanla gözden geçir ve düzenle"),
              d: t(
                "Read your week, change what does not fit, and let the rhythm settle.",
                "Haftanı incele, uymayanları değiştir ve ritmin oturmasına izin ver.",
              ),
            },
          ].map((step, i) => (
            <li key={step.t}>
              <Card className="how-card h-full">
                <span className="how-number">0{i + 1}</span>
                <h3 className="mt-8 text-[1.15rem] font-semibold">{step.t}</h3>
                <p className="mt-2 text-[0.95rem] text-muted-foreground">{step.d}</p>
              </Card>
            </li>
          ))}
        </ol>
        <div className="mt-8 text-center">
          <TextLink to="/how-it-works">
            {t("See the full walkthrough", "Tüm anlatımı gör")}
          </TextLink>
        </div>
      </Section>

      {/* Windows release */}
      <Section className="alpha-section border-y border-border" labelledBy="release-heading">
        <div className="alpha-card relative overflow-hidden rounded-[24px] border border-border p-6 md:p-10">
          <StatusPill>
            {releaseConfig.version} · {t("Stable Windows release", "Kararlı Windows sürümü")}
          </StatusPill>
          <h2
            id="release-heading" tabIndex={-1}
            className="relative mt-5 text-[clamp(1.5rem,3vw,2.25rem)] font-semibold"
          >
            Kvieta {releaseConfig.version}{" "}
            {t("is available", "yayında")}
          </h2>
          <p className="relative mt-3 max-w-[62ch] text-muted-foreground">
            {t(
              "V1 adds a redesigned Control Center, short-video protection, verified startup updates and offline repair. Use Setup once to upgrade from older previews.",
              "V1 ile yeni kontrol merkezi, kısa video koruması, doğrulanmış açılış güncellemeleri ve çevrimdışı onarım geldi. Eski bir önizlemeden geçiyorsan Setup'ı bir kez çalıştır.",
            )}
          </p>
          <div className="relative mt-6 flex flex-wrap gap-4">
            <TextLink to="/changelog">{t("Changelog", "Değişiklikler")}</TextLink>
            <TextLink to="/roadmap">{t("Roadmap", "Yol haritası")}</TextLink>
            <TextLink to="/security">{t("Known limitations", "Bilinen sınırlamalar")}</TextLink>
          </div>
        </div>
      </Section>

      {/* FAQ */}
      <Section className="kvieta-faq" labelledBy="faq-heading">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.58fr)_minmax(0,1.42fr)] lg:gap-16">
          <div>
            <Eyebrow>FAQ</Eyebrow>
            <h2
              id="faq-heading" tabIndex={-1}
              className="mt-2 text-[clamp(2rem,4vw,3rem)] leading-[1.05] font-semibold"
            >
              {t("Questions people ask first", "İnsanların ilk sorduğu sorular")}
            </h2>
            <div className="mt-6 hidden lg:block">
              <TextLink to="/faq">{t("See every answer", "Tüm yanıtları gör")}</TextLink>
            </div>
          </div>
          <div className="faq-stack divide-y divide-border">
            {homeFaqs.map((faq) => (
              <details key={faq.id} className="group px-5 py-1 md:px-6">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[1rem] font-medium">
                  {language === "tr" ? localizedFaqQuestion(faq.id, faq.question) : faq.question}
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                {faq.id === "support" ? (
                  <p className="max-w-[68ch] pb-4 text-[0.97rem] text-muted-foreground">
                    {t("Start on the ", "Yardım istemek için ")}
                    <Link
                      to="/support"
                      className="font-medium text-primary underline underline-offset-4"
                    >
                      {t("support page", "destek sayfasından")}
                    </Link>
                    {t(
                      " to ask for help, report a bug or suggest an idea. You can also check the guide and release notes for known behaviour.",
                      " başlayabilir, hata bildirebilir veya bir fikir önerebilirsin. Bilinen davranışlar için rehbere ve sürüm notlarına da göz atabilirsin.",
                    )}
                  </p>
                ) : (
                  <p className="max-w-[68ch] pb-4 text-[0.97rem] text-muted-foreground">
                    {language === "tr" ? localizedFaq(faq.id, faq.answer) : faq.answer}
                  </p>
                )}
              </details>
            ))}
          </div>
        </div>
        <div className="mt-6 lg:hidden">
          <TextLink to="/faq">
            {t("All frequently asked questions", "Sık sorulan soruların tamamı")}
          </TextLink>
        </div>
      </Section>

      {/* Final CTA */}
      <Section className="kvieta-final border-t border-border" labelledBy="download-heading">
        <div className="final-panel">
          <div className="final-rings" aria-hidden="true" />
          <div className="relative z-10">
            <div className="final-kicker">
              <span aria-hidden="true" />
              {t("Available for Windows x64", "Windows x64 için hazır")}
            </div>
            <h2 id="download-heading" tabIndex={-1} className="mt-7 max-w-[10ch] text-[clamp(2.7rem,6vw,5.3rem)] leading-[0.93] font-semibold tracking-[-0.055em]">
              {t("Make room for your own rhythm.", "Kendi ritmine yer aç.")}
            </h2>
            <p className="final-copy mt-6 max-w-[48ch]">
              {t(
                "Free, open source and designed to keep your screen-time data on your own device.",
                "Ücretsiz, açık kaynaklı ve ekran süresi verilerini kendi cihazında tutmak için tasarlandı.",
              )}
            </p>
          </div>
          <div className="final-action-card relative z-10">
            <span className="final-action-icon" aria-hidden="true">
              <Sparkles className="size-5" />
            </span>
            <p className="mt-5 text-[0.78rem] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
              Kvieta {releaseConfig.version}
            </p>
            <h3 className="mt-2 text-[1.45rem] font-semibold">
              {t("Ready when you are.", "Sen hazır olduğunda hazır.")}
            </h3>
            <p className="mt-3 text-[0.95rem] text-muted-foreground">
              {t(
                "No account. No subscription. Just download and begin.",
                "Hesap yok. Abonelik yok. İndir ve başla.",
              )}
            </p>
            <DownloadButton size="lg" className="mt-7 w-full" />
            <div className="mt-5 text-center text-[0.9rem]">
              <TextLink to="/support">
                {t("Questions or feedback?", "Sorun ya da geri bildirimin mi var?")}
              </TextLink>
            </div>
          </div>
        </div>
      </Section>
    </main>
  );
}

function StoryVisual({ index }: { index: number }) {
  const { translate: t } = useLanguage();
  const visuals = [
    {
      label: t("Weekly overview", "Haftalık genel bakış"),
      rows: [
        t("Mon 4 h 12 m", "Pzt 4 sa 12 dk"),
        t("Tue 5 h 06 m", "Sal 5 sa 06 dk"),
        t("Wed 3 h 24 m", "Çar 3 sa 24 dk"),
      ],
    },
    {
      label: t("Weekly schedule", "Haftalık program"),
      rows: [
        t("Weekdays 09:00 – 18:00", "Hafta içi 09:00 – 18:00"),
        t("Evenings until 21:00", "Akşamlar 21:00'e kadar"),
        t("Sunday: rest day", "Pazar: dinlenme günü"),
      ],
    },
    {
      label: t("Application rules", "Uygulama kuralları"),
      rows: [
        t("Code editor · Unrestricted", "Kod düzenleyici · Sınırsız"),
        t("Browser · Limited 2 h", "Tarayıcı · 2 saat limitli"),
        t("Games · Plan-only", "Oyunlar · Yalnızca planlı"),
      ],
    },
    {
      label: t("Quick Focus", "Hızlı Odak"),
      rows: [
        t("45 minutes", "45 dakika"),
        t("Messaging blocked", "Mesajlaşma engelli"),
        t("Wrap-up at 5 minutes", "5. dakikada kapanış"),
      ],
    },
    {
      label: t("Rhythm Streak", "Ritim Serisi"),
      rows: [
        t("18 successful days", "18 başarılı gün"),
        t("Rest days preserve your streak", "Dinlenme günleri serini korur"),
        t("Next milestone: 30 days", "Sonraki kilometre taşı: 30 gün"),
      ],
    },
  ];
  const v = visuals[index] ?? visuals[0]!;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.85rem] font-medium">{v.label}</p>
        <span className="rounded-full border border-border-strong bg-surface px-2.5 py-0.5 text-[0.7rem] uppercase tracking-[0.1em] text-muted-foreground">
          {t("Example data", "Örnek veri")}
        </span>
      </div>
      <ul className="mt-3 space-y-2">
        {v.rows.map((row) => (
          <li
            key={row}
            className="rounded-[9px] border border-border bg-surface px-3 py-2.5 text-[0.92rem] text-muted-foreground"
          >
            {row}
          </li>
        ))}
      </ul>
    </div>
  );
}
