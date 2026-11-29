import { useText } from "@/components/use-text";
import { releaseConfig } from "@/lib/site";
import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Card, PageHeader, Section, TextLink } from "@/components/kvieta-ui";
import { featureGroups } from "@/content/features";
import { modeComparison } from "@/content/modes";

export const Route = createFileRoute("/features")({
  head: () =>
    pageHead({
      title: `Features — Kvieta for Windows`,
      description: `Awareness, planning, application rules, focus sessions, rhythm, family protection, recovery and local resilience in the Kvieta Windows application.`,
      path: "/features",
    }),
  component: FeaturesPage,
});

function FeaturesPage() {
  const t = useText();
  return (
    <main id="main" className="interior-page features-page">
      <PageHeader
        eyebrow={t("Features")}
        title={t("Everything Kvieta does, and what it deliberately does not.")}
        intro={t(
          `Kvieta ${releaseConfig.version} covers awareness, planning, application rules, focus, rhythm, family protection, recovery and local resilience. Each section describes the need, the behaviour and where to read more.`,
        )}
      />

      <Section>
        <nav aria-label={t("Feature categories")} className="feature-nav mb-14">
          <ul className="flex flex-wrap gap-2">
            {[...featureGroups, { id: "compare-heading", title: " Comparing the three modes " }].map((g) => (
              <li key={g.id}>
                <a
                  href={`#${g.id}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-3.5 text-[0.9rem] text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                >
                  {t(g.title)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="feature-list space-y-16 md:space-y-28">
          {featureGroups.map((group, i) => (
            <article
              key={group.id}
              id={group.id}
              tabIndex={-1}
              aria-labelledby={`${group.id}-heading`}
              className="feature-row grid items-center gap-8 md:grid-cols-2 md:gap-14"
            >
              <div className={i % 2 === 1 ? "md:order-2" : undefined}>
                <h2 id={`${group.id}-heading`} className="text-[clamp(1.6rem,3vw,2.4rem)] leading-tight font-semibold">
                  {t(group.title)}
                </h2>
                <p className="mt-3 max-w-[56ch] text-muted-foreground">
                  <strong className="font-medium text-foreground">{t("The need. ")}</strong>
                  {t(group.need)}
                </p>
                <p className="mt-2 max-w-[56ch] text-muted-foreground">
                  <strong className="font-medium text-foreground">{t("What Kvieta does. ")}</strong>
                  {t(group.behavior)}
                </p>
                <div className="mt-4">
                  <Link
                    to="/guide/$slug"
                    params={{ slug: group.guideSlug }}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {t(" Guide: ")}
                    {t(group.guideLabel)}
                  </Link>
                </div>
              </div>
              <Card className={`feature-card ${i % 2 === 1 ? "md:order-1" : ""}`}>
                <p className="text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {t(" In the application ")}
                </p>
                <ul className="mt-3 space-y-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-[9px] border border-border bg-surface px-3 py-2.5 text-[0.93rem] text-muted-foreground"
                    >
                      {t(item)}
                    </li>
                  ))}
                </ul>
              </Card>
            </article>
          ))}
        </div>
      </Section>

      <Section className="border-t border-border bg-surface" labelledBy="compare-heading">
        <h2 id="compare-heading" tabIndex={-1} className="text-[clamp(1.5rem,3.2vw,2rem)] font-semibold">
          {t(" Comparing the three modes ")}
        </h2>
        <p className="mt-3 max-w-[62ch] text-muted-foreground">
          {t(" Modes differ in what they enforce, not in how carefully they treat your data. ")}
        </p>

        {/* Table on wide screens */}
        <div className="mt-8 hidden overflow-hidden rounded-[14px] border border-border bg-surface-raised md:block">
          <table className="w-full border-collapse text-left text-[0.95rem]">
            <caption className="sr-only">
              {t(" Feature availability across Insights, Personal and Family modes ")}
            </caption>
            <thead>
              <tr className="border-b border-border bg-surface">
                <th scope="col" className="p-4 font-semibold">
                  {t(" Capability ")}
                </th>
                <th scope="col" className="p-4 font-semibold">
                  {t(" Insights ")}
                </th>
                <th scope="col" className="p-4 font-semibold">
                  {t(" Personal ")}
                </th>
                <th scope="col" className="p-4 font-semibold">
                  {t(" Family ")}
                </th>
              </tr>
            </thead>
            <tbody>
              {modeComparison.map((row) => (
                <tr key={row.feature} className="border-b border-border last:border-0">
                  <th scope="row" className="p-4 font-medium">
                    {t(row.feature)}
                  </th>
                  <td className="p-4 text-muted-foreground">{t(row.insights)}</td>
                  <td className="p-4 text-muted-foreground">{t(row.personal)}</td>
                  <td className="p-4 text-muted-foreground">{t(row.family)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Stacked list on narrow screens */}
        <ul className="mt-8 space-y-3 md:hidden">
          {modeComparison.map((row) => (
            <li key={row.feature}>
              <Card>
                <h3 className="text-[1rem] font-semibold">{t(row.feature)}</h3>
                <dl className="mt-3 space-y-1.5 text-[0.92rem]">
                  {[
                    ["Insights", row.insights],
                    ["Personal", row.personal],
                    ["Family", row.family],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">{t(k)}</dt>
                      <dd className="text-right">{t(v)}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-4">
          <TextLink to="/download">
            {t("Download ")}
            {t(releaseConfig.version)}
          </TextLink>
          <TextLink to="/security">{t("Security and limitations")}</TextLink>
        </div>
      </Section>
    </main>
  );
}
