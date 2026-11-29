import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ThemeProvider, themeScript } from "@/components/theme";
import { LanguageProvider, languageScript, useLanguage } from "@/components/language";
import { buttonClass } from "@/components/kvieta-ui";
import { releaseConfig } from "@/lib/site";

function NotFoundComponent() {
  return (
    <main id="main" className="state-page shell flex min-h-[70vh] flex-col justify-center py-20">
      <title>Page not found — Kvieta</title>
      <meta name="robots" content="noindex" />
      <p className="text-[0.78rem] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
        404
      </p>
      <h1 className="mt-2 text-[clamp(1.9rem,4.4vw,2.7rem)] font-semibold">
        This page is not here.
      </h1>
      <p className="mt-4 max-w-[60ch] text-muted-foreground">
        The link may have changed, or the address may have been typed incorrectly.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link to="/" className={buttonClass("primary")}>
          Return home
        </Link>
        <Link to="/guide" className={buttonClass("secondary")}>
          Browse the guide
        </Link>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <main id="main" className="state-page shell flex min-h-[70vh] flex-col justify-center py-20">
      <title>This page didn’t load — Kvieta</title>
      <meta name="robots" content="noindex" />
      <h1 className="text-[clamp(1.7rem,4vw,2.4rem)] font-semibold">This page didn’t load.</h1>
      <p className="mt-4 max-w-[60ch] text-muted-foreground">
        Something went wrong while showing this page. You can try again, or head back to the
        homepage.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className={buttonClass("primary")}
        >
          Try again
        </button>
        <Link to="/" className={buttonClass("secondary")}>
          Return home
        </Link>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        title: matches.some(
          (match) => match.status === "notFound" || match._notFound || match.pathname === "/404",
        )
          ? "Page not found — Kvieta"
          : matches.some((match) => match.status === "error")
            ? "This page didn’t load — Kvieta"
            : "Kvieta — Calm screen time for Windows",
      },
      ...(matches.some(
        (match) =>
          match.status === "notFound" ||
          match.status === "error" ||
          match._notFound ||
          match.pathname === "/404",
      )
        ? [{ name: "robots", content: "noindex" }]
        : []),
      {
        name: "description",
        content:
          "Kvieta is a calm, local-first Windows application for understanding and managing screen time.",
      },
      { property: "og:site_name", content: "Kvieta" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#4E5A35" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Kvieta",
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Windows 64-bit",
          softwareVersion: releaseConfig.version,
          isAccessibleForFree: true,
          license: "https://opensource.org/licenses/MIT",
          description:
            "A calm, local-first Windows application for understanding and managing screen time.",
          url: "https://github.com/Rel0adediso/kvieta-app",
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: languageScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <LanguageProvider>
          <ThemeProvider>
            <AppFrame>{children}</AppFrame>
          </ThemeProvider>
        </LanguageProvider>
        <Scripts />
      </body>
    </html>
  );
}

function AppFrame({ children }: { children: ReactNode }) {
  const { translate } = useLanguage();
  const dashboard = useRouterState({ select: (state) => state.location.pathname === "/dashboard" });
  if (dashboard) return <>{children}</>;
  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-[9px] bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60]"
      >
        {translate("Skip to content", "İçeriğe geç")}
      </a>
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </div>
    </>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
