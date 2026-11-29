import { useText } from "@/components/use-text";
import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";

import { Card, ExternalA, PageHeader, Section, StatusPill, TextLink } from "@/components/kvieta-ui";
import { changelogNote, releases } from "@/content/changelog";
import { links, releaseConfig } from "@/lib/site";

export const Route = createFileRoute("/changelog")({
  head: () =>
    pageHead({
      title: `Changelog — Kvieta`,
      description: `What changed in Kvieta ${releaseConfig.version}, including Guardian protection, manager phone connections and installer repair.`,
      path: "/changelog",
    }),
  component: ChangelogPage,
});

function ChangelogPage() {
  const t = useText();
  return (
    <main id="main" className="interior-page">
      <PageHeader
        eyebrow={t("Changelog")}
        title={t("Release notes.")}
        intro={t(
          "A summary of verified changes. Full notes, checksums and the release manifest live on the GitHub release page.",
        )}
      >
        <ExternalA href={links.releaseNotes}>{t("RELEASE_NOTES.md on GitHub")}</ExternalA>
      </PageHeader>

      <Section>
        <div className="space-y-10">
          {releases.map((release) => (
            <article
              key={release.version}
              className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
            >
              <div className="lg:sticky lg:top-24 lg:self-start">
                <h2 className="text-[1.5rem] font-semibold">{t(release.version)}</h2>
                <div className="mt-2">
                  <StatusPill>{t(release.status)}</StatusPill>
                </div>
              </div>
              <div>
                <p className="max-w-[62ch] text-muted-foreground">{t(release.summary)}</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {release.sections.map((section) => (
                    <Card key={section.title}>
                      <h3 className="text-[1.05rem] font-semibold">{t(section.title)}</h3>
                      <ul className="mt-3 space-y-2 text-[0.94rem] text-muted-foreground">
                        {section.items.map((item) => (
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
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-10 max-w-[62ch] text-[0.95rem] text-muted-foreground">
          {t(changelogNote)}
        </p>

        <div className="mt-6 flex flex-wrap gap-4">
          <TextLink to="/download">
            {t("Download ")}
            {t(releaseConfig.version)}
          </TextLink>
          <TextLink to="/roadmap">{t("Roadmap")}</TextLink>
        </div>
      </Section>
    </main>
  );
}
