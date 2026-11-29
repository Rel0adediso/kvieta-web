import { useText } from "@/components/use-text";
import { releaseConfig } from "@/lib/site";
import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";

import { DashboardMock } from "@/components/dashboard-mock";
import { Card, DownloadButton, Note, PageHeader, Section, TextLink } from "@/components/kvieta-ui";

export const Route = createFileRoute("/how-it-works")({
  head: () =>
    pageHead({
      title: `How Kvieta works — See, choose, act, reflect`,
      description: `From installing Kvieta to reading your week: how the see, choose, act, continue, reflect and adjust cycle works in the Windows application.`,
      path: "/how-it-works",
    }),
  component: HowItWorks,
});

const cycle = [
  { step: "See", body: "Local usage history shows how the day and week actually went." },
  { step: "Choose", body: "You decide which boundaries are worth having, and where." },
  { step: "Act", body: "Plans, limits, rules and focus sessions put that decision into practice." },
  { step: "Continue", body: "The Rhythm Streak carries continuity, rest days included." },
  { step: "Reflect", body: "Weekly insights and focus reporting show what the week held." },
  { step: "Adjust", body: "Change the plan when the plan no longer fits the life around it." },
];

function HowItWorks() {
  const t = useText();
  return (
    <main id="main" className="interior-page how-page">
      <PageHeader
        eyebrow={t("How it works")}
        title={t("See, choose, act, continue, reflect, adjust.")}
        intro={t(
          "Kvieta is a Windows desktop application, not a dashboard you log into. It runs on your computer, records what you configure, and helps you shape the day around what you find.",
        )}
      >
        <DownloadButton />
      </PageHeader>

      <Section labelledBy="steps-heading">
        <h2 id="steps-heading" className="text-[clamp(1.5rem,3.2vw,2rem)] font-semibold">
          {t(" Getting started takes three steps ")}
        </h2>
        <ol className="how-page-steps mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              t: "Download the Windows application",
              d: `Install the ${releaseConfig.version} Windows release from the download page. The package is self-contained, so the .NET SDK is not needed.`,
            },
            {
              t: "Choose a usage mode and starting template",
              d: "Setup starts from what you want to change, then offers five editable templates. Insights, Personal and Family are all available from the start.",
            },
            {
              t: "Review your usage and adjust your rhythm",
              d: "Give it a few ordinary days. Then read the week and change the parts that do not fit.",
            },
          ].map((s, i) => (
            <li key={s.t}>
              <Card className="how-page-card h-full">
                <span className="text-[0.85rem] font-semibold text-primary tabular-nums">
                  {t(" Step ")}
                  {t(i + 1)}
                </span>
                <h3 className="mt-2 text-[1.05rem] font-semibold">{t(s.t)}</h3>
                <p className="mt-2 text-[0.95rem] text-muted-foreground">{t(s.d)}</p>
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      <Section className="border-y border-border bg-surface" labelledBy="cycle-heading">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-14">
          <div>
            <h2 id="cycle-heading" className="text-[clamp(1.5rem,3.2vw,2rem)] font-semibold">
              {t(" The cycle Kvieta supports ")}
            </h2>
            <p className="mt-3 max-w-[56ch] text-muted-foreground">
              {t(
                " Nothing here is a one-off setup task. The application is built around a loop you return to, at whatever pace suits you. ",
              )}
            </p>
            <ol className="cycle-list mt-6 space-y-3">
              {cycle.map((c, i) => (
                <li
                  key={c.step}
                  className="flex gap-4 rounded-[12px] border border-border bg-surface-raised p-4"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-surface text-[0.85rem] font-semibold tabular-nums text-primary"
                  >
                    {t(i + 1)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[1rem] font-semibold">{t(c.step)}</h3>
                    <p className="text-[0.93rem] text-muted-foreground">{t(c.body)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <DashboardMock />
        </div>
      </Section>

      <Section labelledBy="expect-heading">
        <h2 id="expect-heading" className="text-[clamp(1.5rem,3.2vw,2rem)] font-semibold">
          {t(" What to expect in ")}
          {t(releaseConfig.version)}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Note>
            {t(" The features described across this site are implemented in ")}
            {t(releaseConfig.version)}
            {t(
              ". Real-device, installer, Guardian, multi-monitor and Windows lifecycle validation is still in progress. ",
            )}
          </Note>
          <Note tone="warning">
            {t(
              " Family protection is designed for standard Windows accounts. Someone with physical access and Windows administrator privileges may bypass desktop-level restrictions. ",
            )}
          </Note>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <TextLink to="/guide">{t("Read the guide")}</TextLink>
          <TextLink to="/faq">{t("Frequently asked questions")}</TextLink>
          <TextLink to="/download">
            {t("Download ")}
            {t(releaseConfig.version)}
          </TextLink>
        </div>
      </Section>
    </main>
  );
}
