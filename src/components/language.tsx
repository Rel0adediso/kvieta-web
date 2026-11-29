import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Language = "en" | "tr";

const STORAGE_KEY = "kvieta-language";

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  translate: (english: string, turkish: string) => string;
};

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => {},
  translate: (english) => english,
});

export const languageScript = `(function(){var n=navigator.languages&&navigator.languages[0]||navigator.language||"en";var l=/^tr(?:-|$)/i.test(n)?"tr":"en";try{var s=localStorage.getItem("${STORAGE_KEY}");if(s==="en"||s==="tr")l=s;}catch(e){}var d=document.documentElement;d.lang=l;d.dataset.language=l;})();`;

function readLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "tr") return stored;
  } catch {
    /* A blocked storage API must not stop the page from rendering. */
  }
  const preferred = navigator.languages?.[0] || navigator.language || "en";
  return /^tr(?:-|$)/i.test(preferred) ? "tr" : "en";
}

function applyLanguage(language: Language) {
  document.documentElement.lang = language;
  document.documentElement.dataset["language"] = language;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const stored = readLanguage();
    setLanguageState(stored);
    applyLanguage(stored);

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        const next = readLanguage();
        setLanguageState(next);
        applyLanguage(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setLanguage = useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    try {
      localStorage.setItem(STORAGE_KEY, nextLanguage);
    } catch {
      /* storage unavailable; the choice still applies for this visit */
    }
    applyLanguage(nextLanguage);
  }, []);

  const translate = useCallback(
    (english: string, turkish: string) => (language === "tr" ? turkish : english),
    [language],
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, translate }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);

export function LanguageSelector() {
  const { language, setLanguage, translate } = useLanguage();

  return (
    <div
      role="group"
      aria-label={translate("Site language", "Site dili")}
      className="inline-flex items-center gap-0.5 rounded-md border border-border bg-surface p-0.5"
    >
      {(
        [
          ["en", "EN", "English"],
          ["tr", "TR", "Türkçe"],
        ] as const
      ).map(([value, shortLabel, label]) => {
        const active = language === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setLanguage(value)}
            aria-pressed={active}
            aria-label={label}
            title={label}
            className={`grid min-h-10 min-w-10 place-items-center rounded-[7px] px-2 text-[0.75rem] font-semibold tracking-[0.08em] transition-colors duration-150 ${
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            }`}
          >
            {shortLabel}
          </button>
        );
      })}
    </div>
  );
}
