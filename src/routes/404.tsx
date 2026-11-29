import { useText } from "@/components/use-text";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { buttonClass } from "@/components/kvieta-ui";

export const Route = createFileRoute("/404")({
  loader: () => {
    throw notFound();
  },
  head: () => ({
    meta: [
      { title: "Page not found — Kvieta" },
      { name: "robots", content: "noindex" },
      {
        name: "description",
        content: "The page you were looking for is not here.",
      },
    ],
  }),
  component: NotFoundPage,
});

function NotFoundPage() {
  const t = useText();
  return (
    <main id="main" className="state-page shell flex min-h-[70vh] flex-col justify-center py-20">
      <p className="text-[0.78rem] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
        404
      </p>
      <h1 className="mt-2 text-[clamp(1.9rem,4.4vw,2.7rem)] font-semibold">
        {t(" This page is not here. ")}
      </h1>
      <p className="mt-4 max-w-[60ch] text-muted-foreground">
        {t(" The link may have changed, or the address may have been typed incorrectly. ")}
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link to="/" className={buttonClass("primary")}>
          {t(" Return home ")}
        </Link>
        <Link to="/guide" className={buttonClass("secondary")}>
          {t(" Browse the guide ")}
        </Link>
      </div>
    </main>
  );
}
