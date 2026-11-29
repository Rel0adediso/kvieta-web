import { ChevronDown, List } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./language";

const groups = [
  {
    title: ["Discover Kvieta", "Kvieta’yı tanı"],
    sections: [
      ["approach-heading", "Our approach", "Yaklaşımımız"],
      ["modes-heading", "Usage modes", "Kullanım modları"],
      ["stories-heading", "Everyday examples", "Günlük kullanım örnekleri"],
    ],
  },
  {
    title: ["Using Kvieta", "Kvieta’yı kullan"],
    sections: [
      ["mobile-heading", "Android companion", "Android eşlikçisi"],
      ["privacy-heading", "Privacy", "Gizlilik"],
      ["how-heading", "First steps", "İlk adımlar"],
    ],
  },
  {
    title: ["Downloads & help", "İndirme ve yardım"],
    sections: [
      ["release-heading", "Current release", "Güncel sürüm"],
      ["faq-heading", "Common questions", "Sık sorulan sorular"],
      ["download-heading", "Download for Windows", "Windows için indir"],
    ],
  },
] as const;

const sections = groups.flatMap((group) => [...group.sections]);

export function HomeContents() {
  const { translate: t } = useLanguage();
  const menu = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const [currentId, setCurrentId] = useState("");
  const current = sections.find(([id]) => id === currentId);

  useEffect(() => {
    const targets = sections.map(([id]) => ({
      id,
      section: document.getElementById(id)?.closest("section"),
    }));
    let frame = 0;
    function update() {
      frame = 0;
      const edge = (summary.current?.getBoundingClientRect().bottom ?? 0) + 8;
      let active = "";
      for (const { id, section } of targets) {
        if (!section || section.getBoundingClientRect().top > edge) break;
        active = id;
      }
      setCurrentId(active);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function dismiss(event: PointerEvent | FocusEvent) {
      if (menu.current?.open && event.target instanceof Node && !menu.current.contains(event.target)) {
        menu.current.open = false;
      }
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);

  return (
    <nav aria-label={t("On this page", "Bu sayfada")} className="sticky top-16 z-30 border-y border-border bg-background">
      <div className="shell">
        <details
          ref={menu}
          className="group relative"
          onKeyDown={(event) => {
            if (event.key === "Escape" && menu.current?.open) {
              menu.current.open = false;
              summary.current?.focus();
            }
          }}
        >
          <summary ref={summary} id="home-contents" className="flex min-h-12 scroll-mt-16 cursor-pointer list-none items-center gap-2 rounded-md py-1.5 text-sm [&::-webkit-details-marker]:hidden">
            <List aria-hidden="true" className="size-4 shrink-0 text-primary" />
            <span className="font-semibold">{t("On this page", "Bu sayfada")}</span>
            {current && <>
              <span aria-hidden="true" className="text-muted-foreground">/</span>
              <span className="text-muted-foreground">{t(current[1], current[2])}</span>
            </>}
            <ChevronDown aria-hidden="true" className="ml-auto size-4 shrink-0 group-open:rotate-180" />
          </summary>
          <div className="absolute inset-x-0 top-full grid max-h-[calc(100dvh-8rem)] gap-4 overflow-y-auto overscroll-contain rounded-b-xl border border-border bg-surface p-4 shadow-lg sm:grid-cols-3">
            {groups.map(({ title, sections: entries }) => (
              <div key={title[0]}>
                <p className="mb-1 px-3 text-sm font-semibold text-muted-foreground">{t(title[0], title[1])}</p>
                <ul>
                  {entries.map(([id, english, turkish]) => (
                    <li key={id}>
                      <a
                        href={`#${id}`}
                        aria-current={currentId === id ? "location" : undefined}
                        className="flex min-h-11 items-center rounded-md px-3 hover:bg-surface-hover aria-[current=location]:bg-surface-hover aria-[current=location]:font-semibold"
                        onClick={(event) => {
                          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                          if (menu.current) menu.current.open = false;
                          document.getElementById(id)?.focus({ preventScroll: true });
                        }}
                      >
                        {t(english, turkish)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </div>
    </nav>
  );
}
