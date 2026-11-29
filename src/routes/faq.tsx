import { useText } from "@/components/use-text";
import { releaseConfig } from "@/lib/site";
import { pageHead } from "@/lib/seo";
import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";

import { PageHeader, Section, TextLink } from "@/components/kvieta-ui";
import { faqQuestionId, faqs } from "@/content/faq";

const categories = ["Basics", "Modes", "Privacy", "Installing", "Support"] as const;

export const Route = createFileRoute("/faq")({
  head: () =>
    pageHead({
      title: `FAQ — Kvieta for Windows`,
      description: `Answers about Kvieta ${releaseConfig.version}, including local data, usage modes, phone pairing, updates and support.`,
      path: "/faq",
    }),
  component: FaqPage,
});

function FaqPage() {
  const t = useText();
  const hash = useLocation({ select: (location) => location.hash });
  useEffect(() => {
    const target = document.getElementById(hash);
    if (target instanceof HTMLDetailsElement) target.open = true;
  }, [hash]);
  return (
    <main id="main" className="interior-page faq-page">
      <PageHeader
        eyebrow={t("FAQ")}
        title={t("Frequently asked questions.")}
        intro={t(
          `Short, honest answers about what Kvieta does today, where your data lives and what ${releaseConfig.version} means in practice.`,
        )}
      />

      <Section>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-14">
          <nav aria-label={t("Question categories")} className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {t(" Categories ")}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2 lg:flex-col">
              {categories.map((c) => (
                <li key={c}>
                  <a
                    href={`#${c.toLowerCase()}`}
                    className="inline-flex min-h-11 items-center rounded-[9px] border border-border bg-surface px-3 text-[0.92rem] text-muted-foreground hover:bg-surface-hover hover:text-foreground lg:border-0 lg:bg-transparent lg:px-2"
                  >
                    {t(c)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-10">
            {categories.map((category) => {
              const items = faqs.filter((f) => f.category === category);
              if (items.length === 0) return null;
              return (
                <section
                  key={category}
                  id={category.toLowerCase()}
                  tabIndex={-1}
                  className="scroll-mt-24"
                  aria-labelledby={`h-${category.toLowerCase()}`}
                >
                  <h2 id={`h-${category.toLowerCase()}`} className="text-[1.25rem] font-semibold">
                    {t(category)}
                  </h2>
                  <div className="mt-4 divide-y divide-border">
                    {items.map((faq) => (
                      <details key={faq.id} id={faqQuestionId(faq)} className="group scroll-mt-24 py-1">
                        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium">
                          {t(faq.question)}
                          <span
                            aria-hidden="true"
                            className="shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-45"
                          >
                            +
                          </span>
                        </summary>
                        {faq.id === "support" ? (
                          <p className="max-w-[68ch] pb-4 text-[0.97rem] text-muted-foreground">
                            {t("Start on the ")}
                            <Link
                              to="/support"
                              className="font-medium text-primary underline underline-offset-4"
                            >
                              {t("support page")}
                            </Link>
                            {t(
                              " to ask for help, report a bug or suggest an idea. You can also check the guide and release notes for known behaviour.",
                            )}
                          </p>
                        ) : (
                          <p className="max-w-[68ch] pb-4 text-[0.97rem] text-muted-foreground">
                            {t(faq.answer)}
                          </p>
                        )}
                      </details>
                    ))}
                  </div>
                </section>
              );
            })}

            <div className="flex flex-wrap gap-4">
              <TextLink to="/guide">{t("Read the guide")}</TextLink>
              <TextLink to="/support">{t("Get support")}</TextLink>
            </div>
          </div>
        </div>
      </Section>
    </main>
  );
}
