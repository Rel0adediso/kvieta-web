import { useText } from "@/components/use-text";
import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";

import { Card, ExternalA, Note, PageHeader, Section, TextLink } from "@/components/kvieta-ui";
import { links, releaseConfig } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead({
      title: `About Kvieta — Calm, local-first, open source`,
      description: `Why Kvieta exists, how the ${releaseConfig.version} Windows release works, and how to contribute to the project.`,
      path: "/about",
    }),
  component: AboutPage,
});

function AboutPage() {
  const t = useText();
  return (
    <main id="main" className="interior-page">
      <PageHeader
        eyebrow={t("About")}
        title={t("A calmer way to think about computer time.")}
        intro={t(
          "Kvieta started from a simple frustration: most screen-time tools either shame you or lock you out. Neither helps you understand your own day.",
        )}
      />

      <Section>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,1.4fr)] lg:gap-14">
          <div className="prose-kvieta">
            <h2>{t("What Kvieta is")}</h2>
            <p>
              {t(
                " Kvieta is a Windows desktop application for understanding and managing screen time. It records the applications you configure, shows you the shape of your day and week, and lets you set schedules, limits, application rules, focus sessions and breaks. It is not a web dashboard, a mobile application or a cloud service. ",
              )}
            </p>

            <h2>{t("Why it is being developed")}</h2>
            <p>
              {t(
                " Time on a computer disappears quietly. Kvieta exists to make that time visible and intentional, without turning it into punishment. The goal is not fewer hours for their own sake — it is a rhythm that you chose, and can keep. ",
              )}
            </p>

            <h2>{t("Why the language stays calm")}</h2>
            <p>
              {t(
                " Shame is a poor long-term motivator. Kvieta avoids guilt and punishment-based wording everywhere: in the application, in this website, and in error messages. Rest days count as part of a healthy rhythm rather than a broken streak, and boundaries are always adjustable. ",
              )}
            </p>

            <h2>{t("Why local-first matters")}</h2>
            <p>
              {t(
                " Usage history is unusually personal — it shows what you do, when, and for how long. Kvieta keeps plans, rules, usage history, credentials, recovery data and diagnostics on the Windows device by default, and requires no Kvieta account. The optional phone companion is served by the computer over the local network rather than by an internet service. ",
              )}
            </p>

            <h2>{t("The open-source approach")}</h2>
            <p>
              {t(
                " Kvieta is released under the MIT License, and the source code is public. If a claim on this website is not supported by the project, it should not be here — please report it through the support page. ",
              )}
            </p>

            <h2>{t("Current status")}</h2>
            <p>
              {t(" Kvieta ")}
              {t(releaseConfig.version)}
              {t(
                " is the stable Windows release. It includes a redesigned Control Center, signed update verification, and improved recovery and uninstall. ",
              )}
            </p>

            <h2>{t("How to contribute")}</h2>
            <p>
              {t(
                " The most valuable contribution right now is careful testing on real Windows machines: installer paths, Guardian behaviour, multi-monitor setups and everyday use. Code contributions and documentation fixes are welcome through GitHub; product feedback and bug reports belong in the support form. ",
              )}
            </p>

            <h2>{t("How to give feedback")}</h2>
            <p>
              {t(
                " Use the support form and include what you expected, what happened and how to reproduce it. Never include an administrator PIN, a recovery code or any other secret. ",
              )}
            </p>
            <p>
              <TextLink to="/support">{t("Open the support form")}</TextLink>
            </p>
          </div>

          <aside className="space-y-4">
            <Card>
              <h2 className="text-[1.05rem] font-semibold">{t("Development approach")}</h2>
              <p className="mt-2 text-[0.95rem] font-medium">
                {t(" Human-directed product. AI-assisted development. ")}
              </p>
              <p className="mt-2 text-[0.95rem] text-muted-foreground">
                {t(
                  " Product direction, UX decisions and hands-on testing are led by Rel0adediso. Architecture, implementation and test development are carried out collaboratively with AI assistance. ",
                )}
              </p>
            </Card>

            <Card>
              <h2 className="text-[1.05rem] font-semibold">{t("Project links")}</h2>
              <ul className="mt-3 space-y-2 text-[0.95rem]">
                <li>
                  <ExternalA href={links.owner}>{t("Project owner on GitHub")}</ExternalA>
                </li>
                <li>
                  <ExternalA href={links.repo}>{t("Source code")}</ExternalA>
                </li>
                <li>
                  <ExternalA href={links.contributing}>{t("Contributing guide")}</ExternalA>
                </li>
                <li>
                  <ExternalA href={links.license}>{t("MIT License")}</ExternalA>
                </li>
              </ul>
            </Card>

            <Card>
              <h2 className="text-[1.05rem] font-semibold">{t("Read next")}</h2>
              <ul className="mt-3 space-y-2">
                <li>
                  <TextLink to="/roadmap">{t("Roadmap")}</TextLink>
                </li>
                <li>
                  <TextLink to="/security">{t("Security and limitations")}</TextLink>
                </li>
                <li>
                  <TextLink to="/site-info">{t("Site information")}</TextLink>
                </li>
              </ul>
            </Card>
          </aside>
        </div>
      </Section>
    </main>
  );
}
