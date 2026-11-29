import { useText } from "@/components/use-text";
import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";

import { Card, ExternalA, Note, PageHeader, Section, TextLink } from "@/components/kvieta-ui";
import { links, releaseConfig } from "@/lib/site";

export const Route = createFileRoute("/security")({
  head: () =>
    pageHead({
      title: `Security and limitations — Kvieta`,
      description: `How Kvieta protects a family policy on Windows, what Guardian does, how recovery works, and the limitations Kvieta does not pretend to solve.`,
      path: "/security",
    }),
  component: SecurityPage,
});

function SecurityPage() {
  const t = useText();
  return (
    <main id="main" className="interior-page">
      <PageHeader
        eyebrow={t("Security")}
        title={t("What Kvieta protects, and what it cannot.")}
        intro={t(
          "Kvieta is honest about its boundaries. Protection is designed for standard Windows accounts, and no desktop application can defend against an administrator with physical access.",
        )}
      />

      <Section>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,1.4fr)] lg:gap-14">
          <div className="prose-kvieta">
            <h2>{t("The account model")}</h2>
            <p>
              {t(
                " Family mode assumes two Windows accounts: a standard account for the person being supported, and a separate administrator account that holds the Kvieta administrator PIN. This separation is what makes the policy meaningful — a standard account cannot silently remove protection that belongs to the administrator account. ",
              )}
            </p>

            <h2>{t("Kvieta Guardian")}</h2>
            <p>
              {t(
                " Guardian supervises protected sessions and policy storage. It performs health checks and supports administrator-approved repair. Long-session behavior remains part of physical-device testing. ",
              )}
            </p>

            <h2>{t("Local data resilience")}</h2>
            <ul>
              <li>
                {t("Atomic saves, so a crash mid-write does not leave a half-written policy.")}
              </li>
              <li>{t("Last-known-good backups and corruption recovery.")}</li>
              <li>{t("Clock rollback detection.")}</li>
              <li>{t("Concurrent-write protection.")}</li>
            </ul>

            <h2>{t("Recovery")}</h2>
            <p>
              {t(
                " Offline recovery codes work without any network connection. An optional trusted phone can approve a local PIN reset, and can be revoked from the computer at any time. Store recovery codes somewhere separate from the computer. ",
              )}
            </p>

            <h2>{t("Trusted phone limitations")}</h2>
            <p>
              {t(
                " The Kvieta Mobil companion app is an optional native Android application that connects directly to the Windows computer over the local network or end-to-end encrypted local relay. It is not an internet-based cloud service and does not depend on external servers. If the phone cannot reach the computer, use an offline recovery code. ",
              )}
            </p>

            <h2>{t("Physical access and administrator privileges")}</h2>
            <p>
              {t(
                " A person with physical access and Windows administrator privileges may bypass desktop-level restrictions. Kvieta does not promise absolute protection, and any product that does should be treated with suspicion. Family mode raises the effort required to undo a boundary; it does not make it impossible. ",
              )}
            </p>

            <h2>{t("Release validation")}</h2>
            <p>
              {t(releaseConfig.version)}
              {t(
                " is the stable Windows release. Upgrade, administrator repair and uninstall checks passed on Windows test machines. Display scaling and Windows lifecycle testing continue on physical devices. ",
              )}
            </p>

            <h2>{t("Protect your PIN and recovery codes")}</h2>
            <p>
              {t(
                " The administrator PIN and recovery codes are the keys to the policy. Never share them in a screenshot, an issue, a chat message or a support request. ",
              )}
            </p>

            <h2>{t("Reporting a security issue")}</h2>
            <p>
              {t(
                " Start with the private support form and describe the impact and reproduction steps without including secrets. The project security and support documents remain the reference for the current process. ",
              )}
            </p>
            <p>
              <TextLink to="/support">{t("Open the private support form")}</TextLink>
            </p>
          </div>

          <aside className="space-y-4">
            <Card>
              <h2 className="text-[1.05rem] font-semibold">{t("Project documents")}</h2>
              <ul className="mt-3 space-y-2 text-[0.95rem]">
                <li>
                  <ExternalA href={links.securityDocs}>{t("SECURITY.md")}</ExternalA>
                </li>
                <li>
                  <ExternalA href={links.supportDocs}>{t("SUPPORT.md")}</ExternalA>
                </li>
              </ul>
            </Card>
            <Note tone="warning">
              {t(
                " Never share an administrator PIN, recovery code, private document, signing key or other secret when reporting an issue. ",
              )}
            </Note>
            <Card>
              <h2 className="text-[1.05rem] font-semibold">{t("Related pages")}</h2>
              <ul className="mt-3 space-y-2">
                <li>
                  <TextLink to="/privacy">{t("Privacy")}</TextLink>
                </li>
                <li>
                  <TextLink to="/support">{t("Support")}</TextLink>
                </li>
                <li>
                  <TextLink to="/roadmap">{t("Roadmap")}</TextLink>
                </li>
              </ul>
            </Card>
          </aside>
        </div>
      </Section>
    </main>
  );
}
