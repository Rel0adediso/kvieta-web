import { useText } from "@/components/use-text";
import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";

import { Card, ExternalA, Note, PageHeader, Section, TextLink } from "@/components/kvieta-ui";
import { roadmapColumns } from "@/content/roadmap";
import { links, releaseConfig } from "@/lib/site";

export const Route = createFileRoute("/roadmap")({
  head: () =>
    pageHead({
      title: `Roadmap — Kvieta`,
      description: `What is available now in Kvieta, what is still being validated on real devices, and what is planned. No delivery dates are promised.`,
      path: "/roadmap",
    }),
  component: RoadmapPage,
});

function RoadmapPage() {
  const t = useText();
  return (
    <main id="main" className="interior-page roadmap-page">
      <PageHeader
        eyebrow={t("Roadmap")}
        title={t("Where Kvieta is, and where it is going.")}
        intro={t(
          `${releaseConfig.version} is available for Windows x64. See the features in V1 and the work still being tested or planned.`,
        )}
      >
        <ExternalA href={links.roadmapDocs}>{t("ROADMAP.md on GitHub")}</ExternalA>
      </PageHeader>

      <Section>
        <div className="grid gap-5 lg:grid-cols-3">
          {roadmapColumns.map((column) => (
            <section key={column.id} aria-labelledby={column.id}>
              <Card className="h-full">
                <h2 id={column.id} className="text-[1.2rem] font-semibold">
                  {t(column.title)}
                </h2>
                <p className="mt-2 text-[0.93rem] text-muted-foreground">{t(column.description)}</p>
                <ul className="mt-4 space-y-2 text-[0.95rem] text-muted-foreground">
                  {column.items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                      />
                      <span>{t(item)}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          ))}
        </div>

        <div className="mt-8 max-w-[70ch]">
          <Note>
            {t(
              " Items under validation are implemented but not yet confirmed across real devices and Windows lifecycles. They are not presented as finished, and no delivery dates are promised for planned work. ",
            )}
          </Note>
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          <TextLink to="/changelog">
            {t("What shipped in ")}
            {t(releaseConfig.version)}
          </TextLink>
          <TextLink to="/support">{t("Suggest something")}</TextLink>
        </div>
      </Section>
    </main>
  );
}
