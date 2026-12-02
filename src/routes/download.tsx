import { useText } from "@/components/use-text";
import { useLanguage } from "@/components/language";
import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { Copy, Download, ExternalLink, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";

import { buttonClass, Card, ExternalA, Note, PageHeader, Section, TextLink } from "@/components/kvieta-ui";
import { links, releaseConfig as defaultReleaseConfig, mobileReleaseConfig } from "@/lib/site";
import { useLatestRelease } from "@/components/use-latest-release";

export const Route = createFileRoute("/download")({
  head: () =>
    pageHead({
      title: `Download Kvieta for Windows & Mobile Companion`,
      description: `Download Kvieta for Windows x64 and the Kvieta Mobil companion for Android. Self-contained installer, open source, no account required.`,
      path: "/download",
    }),
  component: DownloadPage,
});

const wingetCommand = "winget install kvieta";

function DownloadPage() {
  const text = useText();
  const { language } = useLanguage();
  const t = (en: string, tr?: string) => (tr ? (language === "tr" ? tr : en) : text(en));

  const releaseConfig = useLatestRelease();
  const [nonWindows, setNonWindows] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    const ua = navigator.userAgent;
    setNonWindows(!/Windows/i.test(ua));
  }, []);

  async function copyWingetCommand() {
    try {
      await navigator.clipboard.writeText(wingetCommand);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <main id="main" className="interior-page download-page">
      <PageHeader
        eyebrow={t("Download", "İndir")}
        title={t("Download Kvieta.", "Kvieta'yı İndir.")}
        intro={t(
          `Download Kvieta ${releaseConfig.version} for Windows or the Kvieta Mobil ${mobileReleaseConfig.version} preview for Android. Both are free and open source, with no account required.`,
          `Windows için Kvieta ${releaseConfig.version} veya Android için Kvieta Mobil ${mobileReleaseConfig.version} önizlemesini indirin. İkisi de ücretsiz, açık kaynaklı ve hesapsız çalışır.`,
        )}
      >
        <a href="#windows" className={buttonClass("secondary")}>
          <Download aria-hidden="true" className="size-4" />
          Windows
        </a>
        <a href="#android" className={buttonClass("secondary")}>
          <Smartphone aria-hidden="true" className="size-4" />
          Android
        </a>
      </PageHeader>

      <Section>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
          <div className="space-y-8">
            <Card className="download-primary">
              <div className="flex items-center justify-between gap-3">
                <h2 id="windows" tabIndex={-1} className="inline-flex scroll-mt-24 items-center gap-2 rounded-full border border-border-strong bg-surface px-3 py-1 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-foreground">
                  {t("Windows Desktop App", "Windows Masaüstü Uygulaması")}
                </h2>
                <span className="text-[0.82rem] font-medium text-muted-foreground">
                  {t("Primary application", "Ana uygulama")}
                </span>
              </div>

              <p role="status" className="mt-4 text-sm text-muted-foreground">
                {t(
                  releaseConfig.loading
                    ? "Checking the latest release…"
                    : releaseConfig.checked
                      ? "Latest release checked on GitHub."
                      : "The latest release could not be checked. Showing the last known version; you can also check GitHub.",
                )}
              </p>
              <dl className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <dt className="text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {t(" Current release ")}
                  </dt>
                  <dd className="mt-1 text-[1.15rem] font-semibold">{t(releaseConfig.version)}</dd>
                </div>
                <div>
                  <dt className="text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {t(" Status ")}
                  </dt>
                  <dd className="mt-1 text-[1.15rem] font-semibold">{t(releaseConfig.channel)}</dd>
                </div>
                <div>
                  <dt className="text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {t(" Platform ")}
                  </dt>
                  <dd className="mt-1 text-[1.15rem] font-semibold">{t(releaseConfig.platform)}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="/api/release/download"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] bg-primary px-5 py-3 font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary-hover"
                >
                  <Download aria-hidden="true" className="size-4" />
                  {t(" Download Setup EXE ")}
                </a>
                <a
                  href={releaseConfig.releasePageUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] border border-border-strong bg-surface px-5 py-3 font-medium hover:bg-surface-hover"
                >
                  {t(" Release page ")}
                  <ExternalLink aria-hidden="true" className="size-4" />
                </a>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
                <p>
                  {t(
                    "You can also install Kvieta with WinGet.",
                    "Kvieta’yı WinGet ile de yükleyebilirsiniz.",
                  )}
                </p>
                <button
                  type="button"
                  className={buttonClass("secondary")}
                  aria-label={t(`Copy ${wingetCommand}`, `${wingetCommand} komutunu kopyala`)}
                  onClick={copyWingetCommand}
                >
                  <code>{wingetCommand}</code>
                  <Copy aria-hidden="true" className="size-4 shrink-0" />
                </button>
                <span role="status">
                  {copyStatus === "copied" && t("Copied!", "Kopyalandı!")}
                  {copyStatus === "failed" && t("Could not copy.", "Kopyalanamadı.")}
                </span>
              </div>

              <p className="mt-4 text-[0.9rem] text-muted-foreground">
                {t(" If the download did not start, use the")}
                {t(" ")}
                <a
                  href="/api/release/download"
                  className="text-primary underline underline-offset-4"
                >
                  {t(" direct download link ")}
                </a>
                .
              </p>

              <p className="mt-4 text-[0.9rem] text-muted-foreground">
                {t(
                  "After updating to v1.0.1, pair existing manager phones again to use the new encrypted connection.",
                  "v1.0.1’e güncelledikten sonra yeni şifreli bağlantıyı kullanmak için mevcut yönetici telefonlarını yeniden eşleştirin.",
                )}
              </p>

              {nonWindows && (
                <div className="mt-5">
                  <Note>
                    {t(
                      " Kvieta is currently available for Windows x64. The download link above still works if you want to save the installer for a Windows computer. ",
                    )}
                  </Note>
                </div>
              )}
            </Card>

            {/* Mobile Companion Card */}
            <Card className="download-companion">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-primary">
                  <Smartphone aria-hidden="true" className="size-3.5" />
                  {t("Mobile Companion", "Mobil Destekçi / Eşlikçi")}
                </span>
                <span className="text-[0.82rem] font-medium text-muted-foreground">
                  {t("Companion to Windows", "Windows eşlikçisi")}
                </span>
              </div>

              <div className="mt-4">
                <h2 id="android" tabIndex={-1} className="scroll-mt-24 text-[1.4rem] font-semibold tracking-tight">
                  {t("Kvieta Mobil (Android)", "Android için Kvieta Mobil")}
                </h2>
                <p className="mt-2 text-[0.96rem] leading-relaxed text-muted-foreground">
                  {t(
                    "A calm companion designed to support Kvieta on your PC. Remotely pause or lock your session, approve screen-time extensions with biometrics or PIN, and monitor today's usage from your phone.",
                    "Windows'taki Kvieta uygulamanızı destekleyen sakin bir mobil eşlikçi. Masadan ayrıldığınızda bilgisayarınızı uzaktan kilitleyin veya mola verin, ek süre isteklerini biyometrik veri veya PIN ile onaylayın ve günlük kullanımı canlı takip edin.",
                  )}
                </p>
              </div>

              <dl className="mt-5 grid gap-4 border-y border-border/70 py-4 sm:grid-cols-3">
                <div>
                  <dt className="text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {t("Companion release", "Eşlikçi sürümü")}
                  </dt>
                  <dd className="mt-1 text-[1.15rem] font-semibold">
                    {mobileReleaseConfig.version}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {t("Status", "Durum")}
                  </dt>
                  <dd className="mt-1 text-[1.15rem] font-semibold">
                    {t(mobileReleaseConfig.channel, "Önizleme")}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {t("Platform", "Platform")}
                  </dt>
                  <dd className="mt-1 text-[1.15rem] font-semibold">
                    {mobileReleaseConfig.platform}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 text-sm leading-6 text-muted-foreground">
                {t(
                  "If you have Alpha 1.3 or earlier, uninstall it before installing this APK, then pair your phone again in Kvieta for Windows.",
                  "Alpha 1.3 veya daha eski bir sürüm kullanıyorsanız bu APK’yı kurmadan önce eski uygulamayı kaldırın. Ardından telefonunuzu Windows’taki Kvieta ile yeniden eşleştirin.",
                )}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={mobileReleaseConfig.downloadUrl}
                  download={`kvieta-mobile-${mobileReleaseConfig.tag}.apk`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] bg-primary px-5 py-3 font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary-hover"
                >
                  <Download aria-hidden="true" className="size-4" />
                  {t("Download APK", "APK İndir")}
                </a>
                <a
                  href={mobileReleaseConfig.releasePageUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] border border-border-strong bg-surface px-5 py-3 font-medium hover:bg-surface-hover"
                >
                  {t("Release page", "Sürüm sayfası")}
                  <ExternalLink aria-hidden="true" className="size-4" />
                </a>
                <a
                  href={mobileReleaseConfig.repoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] border border-border bg-surface px-4 py-3 text-[0.92rem] font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                >
                  {t("Mobile repository", "Mobil repo")}
                  <ExternalLink aria-hidden="true" className="size-3.5" />
                </a>
              </div>

              <div className="mt-6 rounded-[14px] border border-border bg-surface/60 p-4">
                <h3 className="text-[0.92rem] font-semibold">
                  {t("What the mobile companion does:", "Mobil destekçi neler sağlar:")}
                </h3>
                <ul className="mt-2.5 space-y-2 text-[0.88rem] text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="font-medium text-foreground">
                        {t("Remote lock & break: ", "Uzaktan kilit & mola: ")}
                      </strong>
                      {t(
                        "Lock your PC or start a rest break instantly when stepping away from your desk.",
                        "Masadan ayrıldığınızda bilgisayarınızı tek dokunuşla kilitleyin veya mola moduna alın.",
                      )}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="font-medium text-foreground">
                        {t("Biometric or PIN approval: ", "Biyometrik veya PIN ile onay: ")}
                      </strong>
                      {t(
                        "Approve extra-time requests from your phone with fingerprint or your computer PIN.",
                        "Bilgisayardan gelen ek süre taleplerini parmak izinizle ya da bilgisayar PIN'inizle onaylayın.",
                      )}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="font-medium text-foreground">
                        {t("Live usage observation: ", "Canlı kullanım takibi: ")}
                      </strong>
                      {t(
                        "View remaining daily screen time and categorized app usage in real time.",
                        "Bugünün kalan süresini ve uygulama kullanımını telefonunuzdan anlık görün.",
                      )}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                    <span>
                      <strong className="font-medium text-foreground">
                        {t("Zero cloud storage: ", "Sıfır bulut kaydı: ")}
                      </strong>
                      {t(
                        "Pairs directly over local Wi-Fi or encrypted relay via QR scan. No account required.",
                        "Wi-Fi veya şifreli röle üzerinden QR kodla saniyeler içinde eşleşir. Hesap gerekmez.",
                      )}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-5">
                <Note>
                  {t(
                    "Important: Kvieta Mobil is an optional companion. All screen time rules, daily limits, and policies run locally on your Windows PC.",
                    "Önemli: Kvieta Mobil bir destekçi uygulamadır. Tüm ekran kuralları, günlük limitler ve koruma politikaları bilgisayarınız üzerinde çalışır; mobil uygulama bu süreci telefonunuzdan yönetmenizi sağlar.",
                  )}
                </Note>
              </div>

              <div className="mt-3 px-1">
                <p className="text-[0.82rem] leading-relaxed text-muted-foreground">
                  {t(
                    "Samsung (One UI 6+) tip: If installation is paused by Auto Blocker, you can temporarily allow it in Settings > Security and privacy > Auto Blocker.",
                    "Samsung (One UI 6+) ipucu: Kurulum Otomatik Engelleyici (Auto Blocker) tarafından durdurulursa, Ayarlar > Güvenlik ve gizlilik > Otomatik Engelleyici menüsünden geçici olarak izin verebilirsiniz.",
                  )}
                </p>
              </div>
            </Card>

            <div className="mt-8 space-y-6">
              <section aria-labelledby="about-package">
                <h2 id="about-package" className="text-[1.25rem] font-semibold">
                  {t(" About this package ")}
                </h2>
                <ul className="mt-3 space-y-2 text-muted-foreground">
                  <li>
                    {t("The installer supports ")}
                    {t(releaseConfig.installerLanguages.join(" and "))}.
                  </li>
                  <li>{t("The self-contained package does not require the .NET SDK.")}</li>
                  <li>
                    {t(releaseConfig.version)}
                    {t(
                      " is designed to install over an existing Kvieta installation while preserving settings, usage history, recovery material and protected policy. ",
                    )}
                  </li>
                  <li>
                    {t(
                      " The release page contains the MSI, SHA-256 files, the release manifest and detailed notes. ",
                    )}
                  </li>
                </ul>
              </section>

              <section aria-labelledby="verify">
                <h2 id="verify" className="text-[1.25rem] font-semibold">
                  {t(" Verify before you run it ")}
                </h2>
                <p className="mt-3 text-muted-foreground">
                  {t(
                    " The community package is intentionally unsigned, so Windows SmartScreen may show an “Unknown publisher” warning. Verify the Setup EXE against the SHA-256 file published on the release page before running it. Do not disable Windows security features. ",
                  )}
                </p>
                <div className="mt-4">
                  <ExternalA href={releaseConfig.releasePageUrl}>
                    {t(" Open the ")}
                    {t(releaseConfig.version)}
                    {t(" release page for checksums ")}
                  </ExternalA>
                </div>
              </section>
            </div>
          </div>

          <aside className="download-aside space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Card>
              <h2 className="text-[1.05rem] font-semibold">{t("Before you install")}</h2>
              <ul className="mt-3 space-y-2 text-[0.95rem] text-muted-foreground">
                <li>{t("No Kvieta account is required.")}</li>
                <li>{t("Plans, rules, history and recovery data stay on the device.")}</li>
                <li>{t("Family mode expects a separate Windows administrator account.")}</li>
                <li>
                  {t(releaseConfig.version)}
                  {t(
                    " is still under real-device, installer, Guardian, multi-monitor and Windows lifecycle validation. ",
                  )}
                </li>
              </ul>
            </Card>
            <Card>
              <h2 className="text-[1.05rem] font-semibold">{t("Next steps")}</h2>
              <ul className="mt-3 space-y-2">
                <li>
                  <TextLink to="/guide/getting-started">{t("Getting started guide")}</TextLink>
                </li>
                <li>
                  <TextLink to="/guide/trusted-phone-and-local-network">
                    {t("Pairing Kvieta Mobil companion", "Kvieta Mobil eşleştirme rehberi")}
                  </TextLink>
                </li>
                <li>
                  <TextLink to="/changelog">
                    {t("What changed in ")}
                    {t(releaseConfig.version)}
                  </TextLink>
                </li>
                <li>
                  <TextLink to="/support">{t("Report a problem")}</TextLink>
                </li>
              </ul>
            </Card>
            <Card>
              <h2 className="text-[1.05rem] font-semibold">{t("Source code")}</h2>
              <p className="mt-2 text-[0.95rem] text-muted-foreground">
                {t(
                  "Kvieta and Kvieta Mobil are open source under the MIT License.",
                  "Kvieta ve Kvieta Mobil, MIT Lisansı ile sunulan açık kaynaklı projelerdir.",
                )}
              </p>
              <div className="mt-3 space-y-2">
                <div>
                  <ExternalA href={links.repo}>
                    {t("Windows app (kvieta-app)", "Windows uygulaması (kvieta-app)")}
                  </ExternalA>
                </div>
                <div>
                  <ExternalA href={links.mobileRepo}>
                    {t("Mobile companion (kvieta-mobile)", "Mobil eşlikçi (kvieta-mobile)")}
                  </ExternalA>
                </div>
              </div>
            </Card>
          </aside>
        </div>
      </Section>
    </main>
  );
}
