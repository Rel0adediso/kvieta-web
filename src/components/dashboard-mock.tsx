import { Clock, Play, Sparkles } from "lucide-react";

import { ExampleDataBadge } from "./kvieta-ui";
import { useLanguage } from "./language";

const week = [
  { day: "Mon", label: "Monday", hours: 4.2 },
  { day: "Tue", label: "Tuesday", hours: 5.1 },
  { day: "Wed", label: "Wednesday", hours: 3.4 },
  { day: "Thu", label: "Thursday", hours: 4.8 },
  { day: "Fri", label: "Friday", hours: 5.6 },
  { day: "Sat", label: "Saturday", hours: 2.3 },
  { day: "Sun", label: "Sunday", hours: 1.9 },
];

const apps = [
  { name: "Code editor", time: "1 h 48 m", pct: (108 / 197) * 100 },
  { name: "Browser", time: "1 h 05 m", pct: (65 / 197) * 100 },
  { name: "Messaging", time: "24 m", pct: (24 / 197) * 100 },
];

const max = Math.max(...week.map((d) => d.hours));

/**
 * A representative Kvieta desktop interface built with HTML and CSS.
 * It is not connected to any device and every value is example data.
 */
export function DashboardMock() {
  const { translate } = useLanguage();
  const localizedWeek = week.map((day) => ({
    ...day,
    day: translate(
      day.day,
      { Mon: "Pzt", Tue: "Sal", Wed: "Çar", Thu: "Per", Fri: "Cum", Sat: "Cmt", Sun: "Paz" }[
        day.day
      ] ?? day.day,
    ),
    label: translate(
      day.label,
      {
        Monday: "Pazartesi",
        Tuesday: "Salı",
        Wednesday: "Çarşamba",
        Thursday: "Perşembe",
        Friday: "Cuma",
        Saturday: "Cumartesi",
        Sunday: "Pazar",
      }[day.label] ?? day.label,
    ),
  }));
  const localizedApps = apps.map((app) => ({
    ...app,
    name: translate(
      app.name,
      { "Code editor": "Kod düzenleyici", Browser: "Tarayıcı", Messaging: "Mesajlaşma" }[
        app.name
      ] ?? app.name,
    ),
  }));
  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-[16px] border border-border-strong bg-surface-raised shadow-raised">
        <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-primary-soft" />
            <span className="truncate text-[0.85rem] font-medium">
              Kvieta — {translate("Overview", "Genel bakış")}
            </span>
          </div>
          <ExampleDataBadge />
        </div>

        <div className="dashboard-cards grid gap-4 p-4 sm:grid-cols-2 md:p-5">
          <div className="rounded-[12px] border border-border bg-surface p-4">
            <p className="text-[0.8rem] text-muted-foreground">
              {translate("Today so far", "Bugün şu ana kadar")}
            </p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">3 h 17 m</p>
            <p className="mt-1 text-[0.85rem] text-muted-foreground">
              {translate("42 minutes less than yesterday", "Düne göre 42 dakika daha az")}
            </p>
          </div>

          <div className="rounded-[12px] border border-border bg-surface p-4">
            <p className="text-[0.8rem] text-muted-foreground">
              {translate("Next scheduled plan", "Sıradaki plan")}
            </p>
            <p className="mt-1 flex items-center gap-2 text-[1.05rem] font-medium">
              <Clock aria-hidden="true" className="size-4 text-primary" />
              {translate("Evening wind-down", "Akşam kapanışı")}
            </p>
            <p className="mt-1 text-[0.85rem] text-muted-foreground">
              {translate("Starts at 21:00", "21:00'de başlar")}
            </p>
          </div>

          <div className="rounded-[12px] border border-border bg-surface p-4 sm:col-span-2">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[0.8rem] text-muted-foreground">
                {translate("This week", "Bu hafta")}
              </p>
              <p className="text-[0.8rem] text-muted-foreground tabular-nums">
                {translate(
                  "27 h 18 m total · 3 h 54 m daily average",
                  "27 sa 18 dk toplam · günlük ortalama 3 sa 54 dk",
                )}
              </p>
            </div>
            <ul className="mt-3 flex h-24 items-end gap-2" aria-hidden="true">
              {localizedWeek.map((d, index) => (
                <li
                  key={d.day}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span
                    className="usage-column w-full rounded-[4px] bg-primary-soft"
                    style={{
                      height: `${Math.round((d.hours / max) * 80)}%`,
                      animationDelay: `${180 + index * 65}ms`,
                    }}
                  />
                  <span className="text-[0.7rem] text-muted-foreground">{d.day}</span>
                </li>
              ))}
            </ul>
            <p className="sr-only">
              {translate("Example weekly usage", "Örnek haftalık kullanım")}:{" "}
              {localizedWeek
                .map((d) => `${d.label} ${d.hours} ${translate("hours", "saat")}`)
                .join(", ")}
              .
            </p>
          </div>

          <div className="rounded-[12px] border border-border bg-surface p-4">
            <p className="text-[0.8rem] text-muted-foreground">
              {translate("Most-used applications", "En çok kullanılan uygulamalar")}
            </p>
            <ul className="mt-3 space-y-2.5">
              {localizedApps.map((a) => (
                <li key={a.name}>
                  <div className="flex items-baseline justify-between gap-3 text-[0.88rem]">
                    <span className="truncate">{a.name}</span>
                    <span className="shrink-0 tabular-nums text-muted-foreground">{a.time}</span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-hover"
                  >
                    <span
                      className="usage-fill block h-full rounded-full bg-primary"
                      style={{ width: `${a.pct}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-surface p-4">
            <div>
              <p className="text-[0.8rem] text-muted-foreground">
                {translate("Quick Focus", "Hızlı Odak")}
              </p>
              <p className="mt-1 text-[0.95rem]">
                {translate("Repeat last session · 45 minutes", "Son oturumu tekrarla · 45 dakika")}
              </p>
            </div>
            <span className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] bg-primary px-4 text-[0.9rem] font-medium text-primary-foreground">
              <Play aria-hidden="true" className="size-4" />
              {translate("Start focus", "Odağı başlat")}
            </span>
          </div>

          <div className="flex items-start gap-2.5 rounded-[12px] border border-border bg-surface-subtle p-4 sm:col-span-2">
            <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="text-[0.9rem] text-muted-foreground">
              {translate(
                "Your mornings have been steady this week. Evenings are where most of the time collects — a plan there might be enough.",
                "Sabahların bu hafta dengeliydi. Zamanın çoğu akşamlarda birikiyor; orada bir plan yeterli olabilir.",
              )}
            </p>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-[0.85rem] text-muted-foreground">
        {translate(
          "A concept overview combining features from across Kvieta, not an exact screenshot. Values shown are example data and are not from a real device.",
          "Kvieta'daki özellikleri bir araya getiren kavramsal bir görünüm; birebir ekran görüntüsü değildir. Gösterilen değerler örnek veridir ve gerçek bir cihazdan alınmamıştır.",
        )}
      </figcaption>
    </figure>
  );
}
