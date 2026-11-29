import { useText } from "@/components/use-text";
import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";

import { Card, ExternalA, PageHeader, Section, TextLink } from "@/components/kvieta-ui";
import { links, releaseConfig } from "@/lib/site";

export const Route = createFileRoute("/site-info")({
  head: () =>
    pageHead({
      title: `Site information — Kvieta`,
      description: `Information about this website: project links, MIT licensing, fonts and assets, and what the site stores in your browser.`,
      path: "/site-info",
    }),
  component: SiteInfoPage,
});

function SiteInfoPage() {
  const t = useText();
  return (
    <main id="main" className="interior-page">
      <PageHeader
        eyebrow={t("Site information")}
        title={t("About this website.")}
        intro={t(
          "This site introduces and documents the Kvieta Windows application. The application's public source and license are linked below.",
        )}
      />

      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h2 className="text-[1.15rem] font-semibold">{t("Project")}</h2>
            <ul className="mt-3 space-y-2 text-[0.95rem]">
              <li>
                <ExternalA href={links.repo}>{t("Source code")}</ExternalA>
              </li>
              <li>
                <ExternalA href={links.owner}>{t("Project owner")}</ExternalA>
              </li>
              <li>
                <ExternalA href={links.releases}>{t("Releases")}</ExternalA>
              </li>
              <li>
                <ExternalA href={links.issues}>{t("Issues")}</ExternalA>
              </li>
              <li>
                <TextLink to="/support">{t("Support form")}</TextLink>
              </li>
            </ul>
            <p className="mt-4 text-[0.9rem] text-muted-foreground">
              {t(" Current release: ")}
              {t(releaseConfig.version)} · {t(releaseConfig.channel)}
            </p>
          </Card>

          <Card>
            <h2 className="text-[1.15rem] font-semibold">{t("Licensing")}</h2>
            <p className="mt-3 text-[0.95rem] text-muted-foreground">
              {t(
                " Kvieta is released under the MIT License. The Kvieta name and logo mark belong to the project; please do not redraw, distort or recolour the mark. ",
              )}
            </p>
            <div className="mt-3">
              <ExternalA href={links.license}>{t("Read the MIT License")}</ExternalA>
            </div>
          </Card>

          <Card>
            <h2 className="text-[1.15rem] font-semibold">{t("Fonts and assets")}</h2>
            <ul className="mt-3 space-y-2 text-[0.95rem] text-muted-foreground">
              <li>
                {t(
                  " Typography uses system fonts: Segoe UI Variable Text, Segoe UI, and the operating system default where those are unavailable. No web font is downloaded. ",
                )}
              </li>
              <li>{t("Icons are from the open-source Lucide icon set (ISC License).")}</li>
              <li>
                {t(
                  " The Kvieta logo mark is a project asset. Product interface visuals on this site are representative HTML and CSS mock-ups labelled as example data, not screenshots of a real device. ",
                )}
              </li>
            </ul>
          </Card>

          <Card>
            <h2 className="text-[1.15rem] font-semibold">{t("Storage and preferences")}</h2>
            <ul className="mt-3 space-y-2 text-[0.95rem] text-muted-foreground">
              <li>
                {t(" Theme preference is stored in browser ")}
                <code>{t("localStorage")}</code>
                {t(" under ")}
                <code className="ml-1">{t("kvieta-theme")}</code>.
              </li>
              <li>{t("No analytics, advertising or tracking cookies are configured.")}</li>
              <li>{t("No account, sign-in or newsletter exists on this site.")}</li>
              <li>
                {t(
                  " Guide search runs in your browser. Support and contact messages, including optional screenshots, are sent to the project owner. ",
                )}
              </li>
            </ul>
            <div className="mt-3">
              <TextLink to="/privacy">{t("Full privacy details")}</TextLink>
            </div>
          </Card>

          <Card className="md:col-span-2">
            <h2 className="text-[1.15rem] font-semibold">{t("Hosting and domain")}</h2>
            <p className="mt-3 text-[0.95rem] text-muted-foreground">
              {t(
                " This website is hosted on Cloudflare Workers at kvieta.app. Ordinary server request logs may exist at the hosting layer. ",
              )}
            </p>
          </Card>
        </div>
      </Section>
    </main>
  );
}
