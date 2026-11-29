import { Link } from "@tanstack/react-router";
import { ArrowRight, Download, ExternalLink } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { releaseConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useLanguage } from "./language";

export function Logo({ className = "size-9" }: { className?: string }) {
  return (
    <img
      src="/kvieta-mark.svg"
      alt=""
      width={512}
      height={512}
      className={cn("rounded-[22%] bg-[#EFEBE0]", className)}
    />
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <Logo className="size-8" />
      <span className="text-[1.05rem] font-semibold tracking-tight">Kvieta</span>
    </span>
  );
}

/** Shared button styling, usable on links, anchors and buttons. */
export function buttonClass(
  variant: "primary" | "secondary" | "quiet" = "primary",
  size: "md" | "lg" = "md",
) {
  return cn(
    "kvieta-button inline-flex items-center justify-center gap-2 rounded-[9px] font-medium transition-colors duration-150 min-h-11",
    size === "lg" ? "px-5 py-3 text-[1rem]" : "px-4 py-2.5 text-[0.95rem]",
    variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary-hover",
    variant === "secondary" &&
      "border border-border-strong bg-surface-raised text-foreground hover:bg-surface-hover",
    variant === "quiet" && "text-foreground hover:bg-surface-hover",
  );
}

export function DownloadButton({
  size = "md",
  className,
  compact = false,
  iconOnSmallScreens = false,
}: {
  size?: "md" | "lg";
  className?: string;
  compact?: boolean;
  iconOnSmallScreens?: boolean;
}) {
  const { translate } = useLanguage();
  return (
    <Link
      to="/download"
      aria-label={translate("Download for Windows", "Windows için indir")}
      title={translate("Download for Windows", "Windows için indir")}
      className={cn(
        buttonClass("primary", size),
        iconOnSmallScreens && "size-11 p-0 xl:h-auto xl:w-auto xl:px-4 xl:py-2.5",
        className,
      )}
    >
      <Download aria-hidden="true" className="size-4 shrink-0" />
      <span className={cn("whitespace-nowrap", iconOnSmallScreens && "hidden xl:inline")}>
        {compact
          ? translate("Download", "İndir")
          : translate("Download for Windows", "Windows için indir")}
      </span>
    </Link>
  );
}

export function ExternalA({
  href,
  children,
  className,
  showIcon = true,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  showIcon?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className={cn(
        "text-primary underline underline-offset-4 hover:text-primary-hover [overflow-wrap:anywhere]",
        className,
      )}
    >
      {children}
      {showIcon && (
        <ExternalLink aria-hidden="true" className="ml-1 inline size-3.5 align-[-2px]" />
      )}
    </a>
  );
}

export function Section({
  children,
  className,
  id,
  as: As = "section",
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  as?: "section" | "div";
  labelledBy?: string;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = contentRef.current;
    if (!element || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          element.classList.add("section-enter");
          observer.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <As id={id} aria-labelledby={labelledBy} className={cn("section", className)}>
      <div ref={contentRef} className="shell">
        {children}
      </div>
    </As>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-[0.78rem] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
      {children}
    </p>
  );
}

export function PageHeader({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-hero relative isolate overflow-hidden border-b border-border">
      <div className="page-hero-grid" aria-hidden="true" />
      <div className="page-hero-glow" aria-hidden="true" />
      <span className="page-hero-mark" aria-hidden="true" />
      <div className="page-enter shell relative z-10 py-16 md:py-24">
        {eyebrow && (
          <div className="page-hero-eyebrow">
            <span aria-hidden="true" />
            {eyebrow}
          </div>
        )}
        <h1 className="mt-6 max-w-[15ch] text-[clamp(2.7rem,6.5vw,5.6rem)] leading-[0.96] font-semibold tracking-[-0.052em]">
          {title}
        </h1>
        {intro && (
          <p className="mt-7 max-w-[60ch] text-[1.05rem] leading-relaxed text-muted-foreground md:text-[1.12rem]">
            {intro}
          </p>
        )}
        {children && (
          <div className="page-hero-actions mt-8 flex flex-wrap items-center gap-4">{children}</div>
        )}
      </div>
    </header>
  );
}

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string | undefined;
}) {
  return (
    <div
      className={cn(
        "kvieta-card min-w-0 [overflow-wrap:anywhere] rounded-[18px] border border-border bg-surface-raised p-5 shadow-soft md:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Note({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "warning";
}) {
  return (
    <div
      className={cn(
        "kvieta-note rounded-[14px] border-l-2 border border-border bg-surface p-4 text-[0.95rem] text-muted-foreground",
        tone === "warning" ? "border-l-warning" : "border-l-primary",
      )}
    >
      {children}
    </div>
  );
}

export function ExampleDataBadge({ className }: { className?: string }) {
  const { translate } = useLanguage();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-border-strong bg-surface px-2.5 py-1 text-[0.72rem] font-medium uppercase tracking-[0.1em] text-muted-foreground",
        className,
      )}
    >
      {translate("Example data", "Örnek veri")}
    </span>
  );
}

export function StatusPill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-[0.82rem] text-muted-foreground">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
      {children}
    </span>
  );
}

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"
    >
      {children}
      <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  );
}

export const currentRelease = releaseConfig;
