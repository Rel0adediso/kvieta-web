import { Link } from "@tanstack/react-router";

import { links, releaseConfig } from "@/lib/site";
import { Logo } from "./kvieta-ui";
import { useLanguage } from "./language";

export function SiteFooter() {
  const { translate } = useLanguage();
  const footerNav = [
    {
      title: translate("Product", "Ürün"),
      links: [
        { label: translate("Features", "Özellikler"), to: "/features" },
        { label: translate("Download", "İndir"), to: "/download" },
        { label: translate("Changelog", "Değişiklikler"), to: "/changelog" },
        { label: translate("Roadmap", "Yol haritası"), to: "/roadmap" },
      ],
    },
    {
      title: translate("Resources", "Kaynaklar"),
      links: [
        { label: translate("Guide", "Rehber"), to: "/guide" },
        { label: translate("FAQ", "SSS"), to: "/faq" },
        { label: translate("Support", "Destek"), to: "/support" },
        { label: translate("Contact me", "İletişim"), to: "/contact" },
        { label: "GitHub", href: links.repo },
      ],
    },
    {
      title: translate("Project", "Proje"),
      links: [
        { label: translate("About", "Hakkında"), to: "/about" },
        { label: translate("Contributing", "Katkıda bulunma"), href: links.contributing },
        { label: translate("MIT License", "MIT Lisansı"), href: links.license },
      ],
    },
    {
      title: translate("Trust", "Güven"),
      links: [
        { label: translate("Privacy", "Gizlilik"), to: "/privacy" },
        {
          label: translate("Security and limitations", "Güvenlik ve sınırlamalar"),
          to: "/security",
        },
        { label: translate("Site information", "Site bilgileri"), to: "/site-info" },
      ],
    },
  ];
  return (
    <footer className="border-t border-border bg-surface">
      <div className="shell grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <Logo className="size-9" />
            <span className="text-[1.05rem] font-semibold">Kvieta</span>
          </div>
          <p className="mt-3 text-[0.95rem] text-muted-foreground">
            {translate(
              "A calm, local-first Windows application for understanding and managing screen time.",
              "Ekran süresini anlamak ve yönetmek için sakin, yerel öncelikli bir Windows uygulaması.",
            )}
          </p>
          <p className="mt-3 text-[0.95rem] font-medium">
            {translate("All in good time.", "Her şey vaktinde.")}
          </p>
          <p className="mt-4 text-[0.85rem] text-muted-foreground">
            {releaseConfig.version} · {translate(releaseConfig.channel, "Kararlı topluluk sürümü")}
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {footerNav.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {group.title}
              </h2>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    {"to" in link && link.to ? (
                      <Link
                        to={link.to}
                        className="text-[0.95rem] text-muted-foreground hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={(link as { href: string }).href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-[0.95rem] text-muted-foreground hover:text-foreground"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-border">
        <div className="shell flex flex-wrap items-center justify-between gap-3 py-5 text-[0.85rem] text-muted-foreground">
          <p>
            {translate(
              "Kvieta is an open-source project released under the MIT License.",
              "Kvieta, MIT Lisansı ile yayımlanan açık kaynaklı bir projedir.",
            )}
          </p>
          <p>
            {translate(
              "Human-directed product. AI-assisted development.",
              "İnsan yönlendirmeli ürün. Yapay zekâ destekli geliştirme.",
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
