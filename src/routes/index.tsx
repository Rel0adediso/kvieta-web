import { DashboardMock } from "@/components/dashboard-mock";
import { DownloadButton, TextLink, buttonClass } from "@/components/kvieta-ui";
import { useLanguage } from "@/components/language";
import { absoluteUrl, pageHead } from "@/lib/seo";
import { mobileReleaseConfig, releaseConfig } from "@/lib/site";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  BarChart3,
  Check,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";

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

function Home() {
  const { translate: t } = useLanguage();
  const uses = [
    {
      icon: BarChart3,
      title: t("Insights", "Farkındalık"),
      tone: "bg-surface-raised",
      description: t(
        "Track your time by app and day. Use your own history to decide what’s worth changing.",
        "Ekran süreni uygulamaya ve güne göre izle. Neyi değiştirmek istediğine kendi kullanım geçmişine bakarak karar ver.",
      ),
    },
    {
      icon: Timer,
      title: t("Personal", "Kişisel"),
      tone: "mode-card--personal",
      description: t(
        "Set limits for the apps that pull you away, plan breaks, and make time for focused work.",
        "Dikkatini dağıtan uygulamalara sınır koy, molalarını planla ve odaklanmak için zaman ayır.",
      ),
    },
    {
      icon: ShieldCheck,
      title: t("Family", "Aile"),
      tone: "mode-card--family",
      description: t(
        "Set screen-time rules for a standard Windows account and handle extra-time requests together.",
        "Standart bir Windows hesabına ekran süresi kuralları koy ve ek süre isteklerini birlikte değerlendir.",
      ),
    },
  ];

  return (
    <main id="main">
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
            <a className="hero-scroll-cue mt-10" href="#approach-heading">
              <ArrowDown aria-hidden="true" className="size-4" />
              {t("Explore the rhythm", "Ritmi keşfet")}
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

      <section
        className="kvieta-approach border-b border-border"
        aria-labelledby="approach-heading"
      >
        <div className="shell grid gap-4 py-12 sm:py-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
          <h2
            id="approach-heading"
            className="max-w-[17ch] scroll-mt-32 text-[clamp(1.9rem,4.4vw,3rem)] leading-tight font-semibold tracking-[-0.045em]"
          >
            {t("Less pressure. More clarity.", "Daha az baskı. Daha çok netlik.")}
          </h2>
          <p className="max-w-[55ch] leading-relaxed text-muted-foreground">
            {t(
              "Kvieta makes computer time visible so you can decide what to do with it. Start by noticing your habits. Set a limit when it helps, and adjust it when your day changes.",
              "Kvieta bilgisayar başında geçirdiğin zamanı görünür kılar. Önce alışkanlıklarını fark et. İşine yaradığında bir sınır koy, günün değiştiğinde de o sınırı yeniden ayarla.",
            )}
          </p>
        </div>
      </section>

      <section className="kvieta-modes border-b border-border" aria-labelledby="modes-heading">
        <div className="shell py-12 sm:py-15">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
            <h2
              id="modes-heading"
              className="text-[clamp(1.65rem,4vw,2.45rem)] font-semibold tracking-[-0.035em]"
            >
              {t("Three ways to use Kvieta", "Kvieta’yı kullanmanın üç yolu")}
            </h2>
            <TextLink to="/features">{t("Compare the modes", "Modları karşılaştır")}</TextLink>
          </div>
          <ul className="mt-6 grid gap-3 md:grid-cols-3 md:gap-4">
            {uses.map(({ icon: Icon, title, description, tone }) => (
              <li key={title} className={`${tone} rounded-2xl border border-border p-5 sm:p-6`}>
                <Icon aria-hidden="true" className="size-5 text-primary" />
                <h3 className="mt-3 text-[1.1rem] font-semibold">{title}</h3>
                <p className="mt-1.5 max-w-[36ch] leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="shell py-12 sm:py-15" aria-labelledby="privacy-heading">
        <div className="privacy-panel grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
          <h2
            id="privacy-heading"
            className="max-w-[17ch] text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-semibold tracking-[-0.04em]"
          >
            {t(
              "Your day is yours. Your data should be too.",
              "Günün sana ait. Verilerin de öyle olmalı.",
            )}
          </h2>
          <div>
            <p className="max-w-[43ch] leading-relaxed text-muted-foreground">
              {t(
                "Kvieta works without an account. Your usage history stays on your Windows device. You choose whether to connect the optional Android companion.",
                "Kvieta hesap açmadan çalışır. Kullanım geçmişin Windows cihazında kalır. Android eşlikçisini bağlayıp bağlamamak sana kalır.",
              )}
            </p>
            <div className="mt-4">
              <TextLink to="/privacy">
                {t("How privacy works", "Verilerin nasıl korunuyor?")}
              </TextLink>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border" aria-labelledby="setup-heading">
        <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-8 sm:py-10">
          <div>
            <h2 id="setup-heading" className="text-xl font-semibold tracking-[-0.02em]">
              {t("Get started on Windows", "Windows’ta başla")}
            </h2>
            <p className="mt-1.5 max-w-[42ch] text-sm leading-relaxed text-muted-foreground">
              {t(
                "Set up your PC first. Pair your phone if you want to manage sessions away from your desk.",
                "Önce bilgisayarında kur. Masandan uzaktayken oturumlarını yönetmek istersen telefonunu eşleştir.",
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              to="/guide/$slug"
              params={{ slug: "getting-started" }}
              className={buttonClass("secondary")}
            >
              {t("Windows setup guide", "Windows kurulum rehberi")}
            </Link>
            <TextLink to="/download">{t("Android companion", "Android eşlikçisi")}</TextLink>
            <TextLink to="/support">{t("Get help", "Yardım al")}</TextLink>
          </div>
        </div>
      </section>
    </main>
  );
}
