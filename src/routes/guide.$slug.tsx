import { useText } from "@/components/use-text";
import {
  createFileRoute,
  Link,
  notFound,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";

import { buttonClass, Note, TextLink } from "@/components/kvieta-ui";
import { getArticle, guideArticles } from "@/content/guide";
import { links } from "@/lib/site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/guide/$slug")({
  loader: ({ params }) => {
    const article = getArticle(params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Article not found — Kvieta guide" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { article } = loaderData;
    return pageHead({
      title: `${article.title} — Kvieta guide`,
      description: article.summary,
      path: `/guide/${article.slug}`,
      type: "article",
    });
  },
  component: GuideArticlePage,
  notFoundComponent: ArticleNotFound,
  errorComponent: ArticleError,
});

function ArticleNotFound() {
  const t = useText();
  return (
    <main id="main" className="shell py-20">
      <title>{t("Article not found — Kvieta guide")}</title>
      <meta name="robots" content="noindex" />
      <h1 className="text-[1.8rem] font-semibold">{t("This guide article is not here.")}</h1>
      <p className="mt-3 max-w-[60ch] text-muted-foreground">
        {t(
          " The article may have been renamed. The guide index lists everything that exists today. ",
        )}
      </p>
      <div className="mt-6">
        <Link to="/guide" className={buttonClass("primary")}>
          {t(" Browse the guide ")}
        </Link>
      </div>
    </main>
  );
}

function ArticleError({ reset }: ErrorComponentProps) {
  const t = useText();
  const router = useRouter();
  return (
    <main id="main" className="shell py-20">
      <title>{t("This article didn’t load — Kvieta guide")}</title>
      <meta name="robots" content="noindex" />
      <h1 className="text-[1.8rem] font-semibold">{t("This article didn’t load.")}</h1>
      <p className="mt-3 max-w-[60ch] text-muted-foreground">
        {t(" You can try again, or return to the guide index. ")}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
          className={buttonClass("primary")}
        >
          {t(" Try again ")}
        </button>
        <Link to="/guide" className={buttonClass("secondary")}>
          {t(" Guide index ")}
        </Link>
      </div>
    </main>
  );
}

function GuideArticlePage() {
  const t = useText();
  const { article } = Route.useLoaderData();
  const index = guideArticles.findIndex((a) => a.slug === article.slug);
  const prev = index > 0 ? guideArticles[index - 1] : null;
  const next = index < guideArticles.length - 1 ? guideArticles[index + 1] : null;

  const contents = (
    <nav
      aria-label={t("On this page")}
      className="article-aside rounded-[18px] border border-border bg-surface p-5"
    >
      <h2 className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {t(" On this page ")}
      </h2>
      <ul className="mt-3 space-y-1.5">
        {article.sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className="flex min-h-11 items-center rounded-md py-2 text-[0.93rem] text-muted-foreground hover:text-foreground"
            >
              {t(s.heading)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <main id="main" className="interior-page article-page">
      <div className="article-hero border-b border-border">
        <div className="shell relative py-14 md:py-20">
          <nav aria-label={t("Breadcrumb")}>
            <ol className="flex flex-wrap items-center gap-2 text-[0.88rem] text-muted-foreground">
              <li>
                <Link to="/" className="hover:text-foreground">
                  {t(" Home ")}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link to="/guide" className="hover:text-foreground">
                  {t(" Guide ")}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-foreground">
                {t(article.title)}
              </li>
            </ol>
          </nav>
          <p className="mt-6 text-[0.78rem] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
            {t(article.category)}
          </p>
          <h1 className="mt-3 max-w-[16ch] text-[clamp(2.4rem,5vw,4.5rem)] leading-[1] font-semibold tracking-[-0.04em]">
            {t(article.title)}
          </h1>
          <p className="mt-4 max-w-[62ch] text-muted-foreground">{t(article.summary)}</p>
        </div>
      </div>

      <div className="shell pt-6 lg:hidden">{contents}</div>
      <div className="shell grid gap-10 py-8 md:py-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)] lg:gap-14 lg:py-16">
        <article className="prose-kvieta">
          {article.sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id} tabIndex={-1}>{t(section.heading)}</h2>
              {section.blocks.map((block, i) => {
                if (block.type === "p") return <p key={i}>{t(block.text)}</p>;
                if (block.type === "ul")
                  return (
                    <ul key={i}>
                      {block.items.map((item) => (
                        <li key={item}>{t(item)}</li>
                      ))}
                    </ul>
                  );
                if (block.type === "ol")
                  return (
                    <ol key={i}>
                      {block.items.map((item) => (
                        <li key={item}>{t(item)}</li>
                      ))}
                    </ol>
                  );
                return (
                  <div key={i} className="my-5 not-prose">
                    <Note tone="warning">{t(block.text)}</Note>
                  </div>
                );
              })}
            </section>
          ))}

          <hr className="my-10 border-border" />
          <p className="text-[0.95rem]">
            {t(" Something missing or wrong here?")}
            {t(" ")}
            <Link to="/support">{t(" Use the support form ")}</Link>
            {t(" , or read the")}
            {t(" ")}
            <a href={links.usageDocs} target="_blank" rel="noreferrer noopener">
              {t(" full user guide ")}
            </a>
            .
          </p>
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="hidden lg:block">{contents}</div>

          <nav
            aria-label={t("Other guide articles")}
            className="article-aside rounded-[18px] border border-border bg-surface p-5 lg:mt-4"
          >
            <h2 className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {t(" All articles ")}
            </h2>
            <ul className="mt-3 space-y-1.5">
              {guideArticles.map((a) => (
                <li key={a.slug}>
                  <Link
                    to="/guide/$slug"
                    params={{ slug: a.slug }}
                    className="block py-1 text-[0.93rem] text-muted-foreground hover:text-foreground data-[status=active]:font-medium data-[status=active]:text-foreground"
                  >
                    {t(a.title)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-4 rounded-[14px] border border-border bg-surface p-4">
            <h2 className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {t(" Related ")}
            </h2>
            <ul className="mt-3 space-y-2">
              <li>
                <TextLink to="/faq">{t("Frequently asked questions")}</TextLink>
              </li>
              <li>
                <TextLink to="/support">{t("Support")}</TextLink>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      <div className="border-t border-border bg-surface">
        <div className="shell grid gap-4 py-8 sm:grid-cols-2">
          {prev ? (
            <Link
              to="/guide/$slug"
              params={{ slug: prev.slug }}
              className="rounded-[12px] border border-border bg-surface-raised p-4 hover:bg-surface-hover"
            >
              <span className="text-[0.8rem] text-muted-foreground">{t("Previous")}</span>
              <span className="mt-1 block font-medium">{t(prev.title)}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              to="/guide/$slug"
              params={{ slug: next.slug }}
              className="rounded-[12px] border border-border bg-surface-raised p-4 text-right hover:bg-surface-hover sm:col-start-2"
            >
              <span className="text-[0.8rem] text-muted-foreground">{t("Next")}</span>
              <span className="mt-1 block font-medium">{t(next.title)}</span>
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
