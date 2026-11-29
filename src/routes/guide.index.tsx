import { useText } from "@/components/use-text";
import { useLanguage } from "@/components/language";
import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Card, ExternalA, PageHeader, Section } from "@/components/kvieta-ui";
import { guideArticles, guideCategories } from "@/content/guide";
import { faqQuestionId, faqs } from "@/content/faq";
import { links, releaseConfig } from "@/lib/site";

export const Route = createFileRoute("/guide/")({
  head: () =>
    pageHead({
      title: `Guide — Using Kvieta on Windows`,
      description: `Step-by-step guidance for Kvieta: getting started, usage modes, schedules, limits, focus sessions, Rhythm Streak, Family mode, recovery and troubleshooting.`,
      path: "/guide",
    }),
  component: GuideIndex,
});

function GuideIndex() {
  const t = useText();
  const { language } = useLanguage();
  const [query, setQuery] = useState("");
  const q = query.trim().toLocaleLowerCase(language);

  const results = useMemo(() => {
    if (!q) return null;
    const articles = guideArticles
      .filter(
        (a) =>
          t(a.title).toLocaleLowerCase(language).includes(q) ||
          t(a.summary).toLocaleLowerCase(language).includes(q) ||
          a.sections.some(
            (s) =>
              t(s.heading).toLocaleLowerCase(language).includes(q) ||
              s.blocks.some((b) =>
                ("text" in b ? t(b.text) : b.items.map(t).join(" "))
                  .toLocaleLowerCase(language)
                  .includes(q),
              ),
          ),
      )
      .map((a) => ({ kind: "Guide" as const, title: a.title, summary: a.summary, slug: a.slug }));

    const faqMatches = faqs
      .filter(
        (f) =>
          t(f.question).toLocaleLowerCase(language).includes(q) ||
          t(f.answer).toLocaleLowerCase(language).includes(q),
      )
      .map((f) => ({ kind: "FAQ" as const, title: f.question, summary: f.answer, slug: faqQuestionId(f) }));

    return [...articles, ...faqMatches];
  }, [language, q, t]);

  return (
    <main id="main" className="interior-page guide-page">
      <PageHeader
        eyebrow={t("Guide")}
        title={t("Using Kvieta, one topic at a time.")}
        intro={t(
          `Practical guidance for the Kvieta Windows application. These articles describe behaviour that exists in ${releaseConfig.version}; the full project documentation lives on GitHub.`,
        )}
      >
        <ExternalA href={links.usageDocs}>{t("English user guide on GitHub")}</ExternalA>
      </PageHeader>

      <Section>
        <form role="search" className="guide-search max-w-2xl" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="guide-search" className="block text-[0.9rem] font-medium">
            {t(" Search the guide and FAQ ")}
          </label>
          <div className="mt-2 flex items-center gap-2 rounded-[9px] border border-border-strong bg-surface-raised px-3">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <input
              id="guide-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("For example: recovery codes")}
              className="min-h-11 w-full bg-transparent text-[0.97rem] outline-none placeholder:text-muted-foreground"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="shrink-0 rounded-[7px] px-2 py-1 text-[0.85rem] text-muted-foreground hover:bg-surface-hover hover:text-foreground"
              >
                {t(" Clear ")}
              </button>
            )}
          </div>
          <p className="mt-2 text-[0.85rem] text-muted-foreground">
            {t(
              " Search runs in your browser across guide articles and frequently asked questions. ",
            )}
          </p>
        </form>

        <div aria-live="polite" className="mt-10">
          {results ? (
            results.length === 0 ? (
              <Card>
                <h2 className="text-[1.1rem] font-semibold">
                  {t("No results for “")}
                  {t(query)}”
                </h2>
                <p className="mt-2 text-[0.95rem] text-muted-foreground">
                  {t(" Try a shorter phrase, or browse the categories below. ")}
                </p>
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="mt-4 inline-flex min-h-11 items-center rounded-[9px] border border-border-strong bg-surface px-4 text-[0.93rem] font-medium hover:bg-surface-hover"
                >
                  {t(" Clear search ")}
                </button>
              </Card>
            ) : (
              <>
                <h2 className="text-[1.1rem] font-semibold">
                  {t(results.length)}
                  {t(" result")}
                  {t(results.length === 1 ? "" : "s")}
                  {t(" for “")}
                  {t(query)}”
                </h2>
                <ul className="mt-4 space-y-3">
                  {results.map((r) => (
                    <li key={`${r.kind}-${r.slug}`}>
                      <Card>
                        <p className="text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                          {t(r.kind)}
                        </p>
                        {r.kind === "Guide" ? (
                          <Link
                            to="/guide/$slug"
                            params={{ slug: r.slug }}
                            className="mt-1 inline-block text-[1.05rem] font-semibold text-primary underline-offset-4 hover:underline"
                          >
                            {t(r.title)}
                          </Link>
                        ) : (
                          <Link
                            to="/faq"
                            hash={r.slug}
                            className="mt-1 inline-block text-[1.05rem] font-semibold text-primary underline-offset-4 hover:underline"
                          >
                            {t(r.title)}
                          </Link>
                        )}
                        <p className="mt-1 line-clamp-3 text-[0.94rem] text-muted-foreground">
                          {t(r.summary)}
                        </p>
                      </Card>
                    </li>
                  ))}
                </ul>
              </>
            )
          ) : (
            <div className="space-y-10">
              {guideCategories.map((category) => {
                const items = guideArticles.filter((a) => a.category === category);
                if (items.length === 0) return null;
                return (
                  <section key={category} aria-labelledby={`cat-${category.replace(/\s/g, "-")}`}>
                    <h2
                      id={`cat-${category.replace(/\s/g, "-")}`}
                      className="text-[1.25rem] font-semibold"
                    >
                      {t(category)}
                    </h2>
                    <ul className="mt-4 grid gap-4 md:grid-cols-2">
                      {items.map((a) => (
                        <li key={a.slug}>
                          <Card className="h-full">
                            <h3 className="text-[1.05rem] font-semibold">
                              <Link
                                to="/guide/$slug"
                                params={{ slug: a.slug }}
                                className="text-primary underline-offset-4 hover:underline"
                              >
                                {t(a.title)}
                              </Link>
                            </h3>
                            <p className="mt-2 text-[0.94rem] text-muted-foreground">
                              {t(a.summary)}
                            </p>
                          </Card>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </Section>
    </main>
  );
}
