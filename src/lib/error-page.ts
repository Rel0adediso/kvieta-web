export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page didn't load — Kvieta</title>
    <meta name="robots" content="noindex" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      * { box-sizing: border-box; }
      body { font: 17px/1.65 'Segoe UI', system-ui, sans-serif; background: #D8D6CC; color: #22231D; display: grid; place-items: center; min-height: 100dvh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #505248; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { min-height: 44px; padding: 0.5rem 1rem; border-radius: 9px; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #4E5A35; color: #F6F5EC; }
      .secondary { background: #EAE6DC; color: #22231D; border-color: #BDBCB0; }
      :focus-visible { outline: 2px solid #4E5A35; outline-offset: 3px; }
      @media (prefers-color-scheme: dark) { body { background: #171813; color: #F1EEE3; } p { color: #B0AC9F; } .primary { background: #B4BC82; color: #202217; } .secondary { background: #1F201A; color: #F1EEE3; border-color: #45483A; } }
    </style>
  </head>
  <body>
    <main class="card">
      <p>Kvieta · All in good time.</p>
      <h1>This page didn't load</h1>
      <p>Something went wrong on our end. You can try refreshing or head back home.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </main>
  </body>
</html>`;
}
