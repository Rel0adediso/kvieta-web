import { useText } from "@/components/use-text";
import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";

import { Card, ExternalA, PageHeader, Section, TextLink } from "@/components/kvieta-ui";
import { links, releaseConfig } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead({
      title: `Privacy — Kvieta`,
      description: `How the Kvieta Windows application handles your data locally, and exactly what this website stores in your browser.`,
      path: "/privacy",
    }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const t = useText();
  return (
    <main id="main" className="interior-page">
      <PageHeader
        eyebrow={t("Privacy")}
        title={t("Your day is yours. Your data should be too.")}
        intro={t(
          "This page separates two different things: the Kvieta Windows application, and this website. They handle data very differently.",
        )}
      />

      <Section>
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <Card>
            <h2 className="text-[1.3rem] font-semibold">{t("The Windows application")}</h2>
            <ul className="mt-4 space-y-3 text-muted-foreground">
              <li>{t("No Kvieta account is required to install or use the application.")}</li>
              <li>{t("Usage history is not sent to a Kvieta service.")}</li>
              <li>
                {t(
                  " Plans, rules, usage history, recovery data and diagnostics remain on the device by default. ",
                )}
              </li>
              <li>
                {t(
                  " Only the applications you configure are recorded, and the recording happens locally. ",
                )}
              </li>
              <li>
                {t(
                  " The optional phone companion is served by the Windows computer and accesses it over the local network. It is not an internet-based remote-control service. ",
                )}
              </li>
              <li>
                {t(
                  " Weekly image cards are designed to be privacy-safe summaries that you choose to create. ",
                )}
              </li>
              <li>
                {t(
                  " My data lets you preview JSON/CSV exports and delete selected usage or rhythm data. Exports can include application names; review them before sharing. ",
                )}
              </li>
            </ul>
            <p className="mt-4 text-[0.9rem] text-muted-foreground">
              {t(" For the technical details of protection and recovery, see the")}
              {t(" ")}
              <ExternalA href={links.securityDocs}>{t("project security documentation")}</ExternalA>
              .
            </p>
          </Card>

          <Card>
            <h2 className="text-[1.3rem] font-semibold">{t("This website")}</h2>
            <p>{t("Your language preference is also stored locally in your browser.")}</p>
            <ul className="mt-4 space-y-3 text-muted-foreground">
              <li>{t("There is no account system, sign-in or newsletter on this website.")}</li>
              <li>
                {t(
                  " No analytics service, advertising pixel or marketing cookie is configured on this website. ",
                )}
              </li>
              <li>
                {t(" Your theme preference (light or dark) is stored in your browser using ")}
                <code className="mx-1 rounded bg-surface px-1.5 py-0.5 text-[0.85em]">
                  {t(" localStorage ")}
                </code>
                {t(" under the key")}
                {t(" ")}
                <code className="rounded bg-surface px-1.5 py-0.5 text-[0.85em]">
                  {t("kvieta-theme")}
                </code>
                {t(
                  " . It never leaves your browser and you can clear it at any time through your browser settings. ",
                )}
              </li>
              <li>
                {t(
                  " Search on the guide page runs entirely in your browser. Nothing you type is sent anywhere. ",
                )}
              </li>
              <li>
                {t(
                  " Support and contact messages, sender details and optional screenshots are stored encrypted in a private inbox on Cloudflare. Access requires the project owner’s password. Copies may also be forwarded to the owner’s Gmail inbox. Replies are sent through Resend. Messages are not public, and your IP address is used to limit repeated form submissions. Form contents are not saved in browser storage. ",
                )}
              </li>
              <li>
                {t(
                  " Support message text may be processed by Cloudflare Workers AI to classify spam, find relevant official help content and prepare a reply draft. Contact messages are left for human review. AI drafts are not sent automatically, and uncertain requests are passed to the project owner. ",
                )}
              </li>
              <li>
                {t(
                  " Like any website, requests may be recorded in ordinary server logs by the hosting provider. The host's logging and retention settings must be reviewed when the production site is configured. ",
                )}
              </li>
            </ul>
          </Card>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <Card>
            <h2 className="text-[1.15rem] font-semibold">{t("External links")}</h2>
            <p className="mt-3 text-muted-foreground">
              {t(
                " Download links, source code and project documentation point to GitHub. When you follow one of those links, GitHub’s own terms and privacy practices apply. Support and contact requests use this site’s private forms instead. ",
              )}
            </p>
            <div className="mt-3">
              <ExternalA href={links.repo}>{t("github.com/Rel0adediso/kvieta-app")}</ExternalA>
            </div>
          </Card>
          <Card>
            <h2 className="text-[1.15rem] font-semibold">{t("Changes to this page")}</h2>
            <p className="mt-3 text-muted-foreground">
              {t(" This page describes what the website and the ")}
              {t(releaseConfig.version)}
              {t(
                " application do today. If either changes, this page changes with it. If you spot something inaccurate here, please report it through support — accuracy matters more than polish. ",
              )}
            </p>
            <div className="mt-3">
              <TextLink to="/support">{t("Report an inaccuracy")}</TextLink>
            </div>
          </Card>
        </div>
      </Section>
    </main>
  );
}
