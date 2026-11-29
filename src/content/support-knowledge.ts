import { faqs } from "./faq.ts";
import { featureGroups } from "./features.ts";
import { guideArticles } from "./guide.ts";
import { modeComparison, modes } from "./modes.ts";
import { roadmapColumns } from "./roadmap.ts";
import { releases } from "./changelog.ts";
import { product, releaseConfig, mobileReleaseConfig } from "../lib/site.ts";

export type SupportKnowledgeItem = {
  id: string;
  title: string;
  text: string;
  keywords?: string[];
  status?: "available" | "validation" | "planned";
};

const blockText = (block: (typeof guideArticles)[number]["sections"][number]["blocks"][number]) =>
  "text" in block ? block.text : block.items.join(" ");

const faqKnowledge: SupportKnowledgeItem[] = faqs.map((faq) => ({
  id: faq.id,
  title: `FAQ: ${faq.question}`,
  text: faq.answer,
  keywords: [faq.category],
}));

const guideKnowledge: SupportKnowledgeItem[] = guideArticles.flatMap((article) =>
  article.sections.map((section) => ({
    id: `guide:${article.slug}:${section.id}`,
    title: `Guide: ${article.title} / ${section.heading}`,
    text: section.blocks.map(blockText).join(" "),
    keywords: [article.category, article.summary],
  })),
);

const featureKnowledge: SupportKnowledgeItem[] = featureGroups.map((feature) => ({
  id: `feature:${feature.id}`,
  title: `Feature: ${feature.title}`,
  text: `${feature.need} ${feature.behavior} Included: ${feature.items.join("; ")}.`,
  keywords: [feature.guideLabel],
}));

const modeKnowledge: SupportKnowledgeItem[] = modes.map((mode) => ({
  id: `mode:${mode.id}`,
  title: `Mode: ${mode.name}`,
  text: `${mode.who} ${mode.provides} ${mode.restrictions} ${mode.points.join("; ")}.`,
  keywords: modeComparison
    .filter((row) => row[mode.id] !== "No" && row[mode.id] !== "Not needed")
    .map((row) => `${row.feature}: ${row[mode.id]}`),
}));

const roadmapKnowledge: SupportKnowledgeItem[] = roadmapColumns.map((column) => ({
  id: `roadmap:${column.id}`,
  title: `Roadmap: ${column.title}`,
  text: `${column.description} ${column.items.join("; ")}.`,
  status:
    column.id === "available" ? "available" : column.id === "planned" ? "planned" : "validation",
}));

const releaseKnowledge: SupportKnowledgeItem[] = releases.map((release) => ({
  id: `release:${release.version.toLowerCase().replaceAll(" ", "-")}`,
  title: `Release: ${release.version} — ${release.status}`,
  text: `${release.summary} ${release.sections
    .map((section) => `${section.title}: ${section.items.join("; ")}`)
    .join(" ")}`,
}));

const operationalKnowledge: SupportKnowledgeItem[] = [
  {
    id: "usage:notifications",
    title: "Usage guide: warnings and notifications",
    text: "Time warnings, focus results, Rhythm celebrations and suggestions are prioritized and deduplicated automatically. Expired notices are discarded after sleep or restart. Low-priority notices do not steal focus from PIN dialogs. The current required action remains available on Today or the session surface. At 15, 5 and 1 minute remaining, the session surface offers calm wrap-up actions. Current documentation does not describe a user-facing notification settings screen or manual notification-frequency control.",
    keywords: [
      "notification notifications warning warnings alert alerts reminder reminders toast",
      "bildirim bildirimler uyarı uyarılar hatırlatma odak oturumu focus session",
    ],
  },
  {
    id: "usage:installation-paths",
    title: "Usage guide: installation and local storage paths",
    text: "Kvieta installs under C:\\Program Files\\Kvieta by default. User settings and history are under %LOCALAPPDATA%\\Kvieta. Protected policy and Guardian state are under %ProgramData%\\Kvieta. Update and repair are designed to preserve them. Downgrading with an older installer is blocked.",
    keywords: ["install folder path location kurulum klasör dosya konum güncelle onar downgrade"],
  },
  {
    id: "usage:health-and-repair",
    title: "Usage guide: System Health and Recovery Center",
    text: "Settings shows application, installer, Guardian and local-data health separately. Confirm clock clears a clock warning after Windows administrator approval but does not change the system clock. Restore settings restores the last validated snapshot without deleting usage history. Repair installation revalidates the app and Guardian without deleting schedules, PIN state or history. A diagnostic report excludes PINs, recovery codes, window titles and content. If Guardian is unhealthy, protected use requests repair or exits safely instead of continuing without protection.",
    keywords: [
      "health repair restore diagnostic guardian clock sağlık onarım geri yükle tanılama saat",
    ],
  },
  {
    id: "usage:data-controls",
    title: "Usage guide: export and deletion controls",
    text: "Settings > Privacy and data > My data shows local categories and date range. JSON and CSV exports are created only after the user chooses a destination and exclude PINs, recovery codes, keys, focus intentions and diagnostics. Deletion separately supports detailed usage, Rhythm data, or both. It does not remove plans, application rules, PIN state, security identity or Guardian protection.",
    keywords: ["export delete data privacy json csv dışa aktar sil veri gizlilik"],
  },
  {
    id: "usage:bug-report",
    title: "Support guide: reporting a bug safely",
    text: "A useful bug report includes the exact Kvieta version and package label, Windows version, standard or administrator account, usage and protection mode, reproduction steps, expected and actual behavior, and monitor, scaling, sleep or lock context when relevant. A privacy-safe diagnostic report can be attached. Never include a PIN, recovery code, signing key, private document, window title or other secret.",
    keywords: ["bug error crash issue report hata sorun çökme bildirme tanılama diagnostic"],
  },
  {
    id: "usage:mobile-companion",
    title: "Usage guide: Kvieta Mobil companion app (Android)",
    text: `Kvieta Mobil is an optional native companion app for Android (${mobileReleaseConfig.version}) that pairs with Kvieta for Windows (${releaseConfig.version}) via QR code over your local Wi-Fi network or end-to-end encrypted relay. It allows monitoring active screen time from your phone, sending remote break and lockout commands, and approving or declining extra-time requests using your phone's biometric fingerprint or your Windows PC PIN. Enforcement remains completely on the Windows PC; Kvieta Mobil is a companion that does not replace Windows Guardian enforcement. The APK is downloaded directly from GitHub Releases without requiring Google Play or account sign-up.`,
    keywords: [
      "mobil mobile android companion eslikci telefon apk qr pairing eslestirme biyometrik pin ek sure uzaktan kilit lock relay",
    ],
  },
  {
    id: "security:boundary",
    title: "Security guide: protection boundary",
    text: "Protected mode targets common bypasses on a standard Windows account managed by a separate administrator. It cannot guarantee protection against Windows administrator rights, physical disk access, Safe Mode, alternate boot media, firmware changes or kernel-level tooling. Kvieta is not enterprise EDR, AppLocker or WDAC.",
    keywords: ["security bypass administrator safe mode güvenlik aşma yönetici koruma"],
  },
];

export const supportKnowledge: SupportKnowledgeItem[] = [
  ...faqKnowledge,
  ...operationalKnowledge,
  ...guideKnowledge,
  ...featureKnowledge,
  ...modeKnowledge,
  ...roadmapKnowledge,
  ...releaseKnowledge,
];

const supportKnowledgeById = new Map(supportKnowledge.map((item) => [item.id, item]));

export function supportSourceTitle(id: string) {
  return supportKnowledgeById.get(id)?.title ?? id;
}

export const projectBrief = `Kvieta (${product.tagline}) is a calm, local-first, open-source Windows x64 desktop application for understanding and managing screen time, accompanied by the optional Kvieta Mobil Android companion app. The current release is ${releaseConfig.version} for Windows and ${mobileReleaseConfig.version} for Mobile. It supports English and Turkish, requires no Kvieta account or subscription, and keeps configured usage, plans, rules, credentials and recovery material on your own devices. Its three modes are Insights (measurement without restrictions), Personal (user-controlled schedules, limits, breaks and focus), and Family (a standard Windows account managed by a separate administrator with PIN and Guardian protection). The desktop app enforces all rules locally; Kvieta Mobil provides companion monitoring, remote lock/break, and biometric/PIN extra-time approvals over your local network. Available features must not be confused with roadmap items; validation items are implemented but still being tested, and planned items must never be described as available. Support is best-effort. Install V1 manually over older previews. Subsequent verified desktop updates install at launch when ready. Guardian updates open the official Setup page. V1 supports offline installer repair and short-video protection in supported browsers.`;

const synonymGroups = [
  ["bildirim", "uyarı", "hatırlatma", "notification", "warning", "reminder", "alert"],
  ["odak", "focus", "session", "oturum"],
  ["hesap", "account", "üyelik", "subscription", "abonelik"],
  ["kurulum", "install", "installer", "setup", "yükle"],
  ["güncelle", "update", "upgrade", "yükselt"],
  ["onar", "repair", "restore", "geri", "yükle"],
  ["veri", "data", "history", "geçmiş", "privacy", "gizlilik"],
  ["aile", "family", "guardian", "koruma", "protected"],
  ["pin", "recovery", "kurtarma", "code", "kod"],
  ["telefon", "phone", "companion", "eşlikçi", "eşleştir"],
  ["uygulama", "application", "app", "program", "kural", "rule"],
  ["süre", "time", "limit", "plan", "schedule", "zaman"],
  ["sil", "delete", "remove", "kaldır", "uninstall"],
  ["hata", "bug", "error", "crash", "çök", "sorun", "issue"],
] as const;

function normalize(value: string) {
  return value
    .toLocaleLowerCase("tr")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9çğıöşü]+/g, " ")
    .trim();
}

function queryTerms(value: string) {
  const base = new Set(
    normalize(value)
      .split(" ")
      .filter((term) => term.length >= 3),
  );
  for (const group of synonymGroups) {
    if (
      group.some((term) => {
        const normalized = normalize(term);
        return [...base].some(
          (queryTerm) => queryTerm === normalized || queryTerm.startsWith(normalized),
        );
      })
    )
      for (const term of group) base.add(normalize(term));
  }
  return [...base];
}

export function selectSupportKnowledge(subject: string, message: string, limit = 18) {
  const terms = queryTerms(`${subject} ${message}`);
  return supportKnowledge
    .map((item, index) => {
      const title = normalize(item.title);
      const searchable = normalize(`${item.title} ${item.text} ${(item.keywords ?? []).join(" ")}`);
      let score = 0;
      for (const term of terms) {
        if (title.includes(term)) score += 5;
        if (searchable.includes(term)) score += 1;
      }
      if (item.id.startsWith("usage:") || item.id.startsWith("security:")) score += 0.25;
      return { item, index, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ item }) => item);
}
