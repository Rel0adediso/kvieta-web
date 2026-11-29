import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { DownloadButton, Wordmark } from "./kvieta-ui";
import { LanguageSelector, useLanguage } from "./language";
import { ThemeSelector } from "./theme";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { translate } = useLanguage();
  const mainNav = [
    { label: translate("Features", "Özellikler"), to: "/features" },
    { label: translate("How it works", "Nasıl çalışır"), to: "/how-it-works" },
    { label: translate("Guide", "Rehber"), to: "/guide" },
    { label: translate("Support", "Destek"), to: "/support" },
    { label: translate("Contact", "İletişim"), to: "/contact" },
    { label: translate("About", "Hakkında"), to: "/about" },
  ];

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/92 backdrop-blur">
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Link
          to="/"
          className="shrink-0 rounded-md"
          aria-label={translate("Kvieta, home", "Kvieta, ana sayfa")}
        >
          <Wordmark />
        </Link>

        <nav aria-label={translate("Main navigation", "Ana gezinme")} className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="inline-flex min-h-11 whitespace-nowrap items-center rounded-[9px] px-3 text-[0.95rem] text-muted-foreground transition-colors duration-150 hover:bg-surface-hover hover:text-foreground data-[status=active]:font-medium data-[status=active]:text-foreground"
                  activeProps={{ "aria-current": "page" }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:block">
            <LanguageSelector />
          </div>
          <div className="hidden sm:block">
            <ThemeSelector />
          </div>
          <DownloadButton compact iconOnSmallScreens />
          <button
            ref={toggleRef}
            type="button"
            className="grid size-11 place-items-center rounded-[9px] border border-border bg-surface text-foreground xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={
              open ? translate("Close menu", "Menüyü kapat") : translate("Open menu", "Menüyü aç")
            }
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-menu"
          ref={panelRef}
          className="menu-enter max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-surface xl:hidden"
        >
          <div className="shell space-y-4 py-4">
            <nav aria-label={translate("Mobile navigation", "Mobil gezinme")}>
              <ul className="space-y-1">
                {mainNav.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="flex min-h-11 items-center rounded-[9px] px-3 text-[1rem] text-muted-foreground hover:bg-surface-hover hover:text-foreground data-[status=active]:bg-surface-hover data-[status=active]:font-medium data-[status=active]:text-foreground"
                      activeProps={{ "aria-current": "page" }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex flex-wrap items-center justify-between gap-3 sm:hidden">
              <div className="flex flex-wrap items-center gap-2">
                <LanguageSelector />
                <ThemeSelector />
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
