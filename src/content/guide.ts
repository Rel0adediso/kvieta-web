import { releaseConfig } from "../lib/site.ts";

export type GuideBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "note"; text: string };

export type GuideSection = {
  id: string;
  heading: string;
  blocks: GuideBlock[];
};

export type GuideArticle = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  sections: GuideSection[];
};

export const guideCategories = [
  "Getting started",
  "Everyday use",
  "Family and protection",
  "Maintenance",
];

export const guideArticles: GuideArticle[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    category: "Getting started",
    summary:
      "Install Kvieta, choose a usage mode and let the first days show you your own pattern.",
    sections: [
      {
        id: "install",
        heading: "Install Kvieta",
        blocks: [
          {
            type: "p",
            text: `Kvieta is a Windows desktop application. Download the ${releaseConfig.version} installer from the download page, then run the Setup EXE. The package is self-contained, so the .NET SDK is not required.`,
          },
          {
            type: "note",
            text: "The community package is intentionally unsigned, so Windows may show an “Unknown publisher” warning. Verify the Setup EXE with the SHA-256 file from the release page instead of turning off Windows security features.",
          },
        ],
      },
      {
        id: "first-run",
        heading: "The first run",
        blocks: [
          {
            type: "p",
            text: "Setup starts from what you want to change rather than from a list of switches. You pick a purpose, then choose one of five editable starting templates, which you can adjust at any time later.",
          },
          {
            type: "ol",
            items: [
              "Choose a usage mode: Insights, Personal or Family.",
              "Pick a starting template that roughly matches your week.",
              "Follow the guided tour in Control Center, or dismiss it with Esc or Skip tutorial. Reopen it with ? or F1.",
              "Let Kvieta record a few ordinary days before changing anything.",
            ],
          },
        ],
      },
      {
        id: "first-week",
        heading: "Your first week",
        blocks: [
          {
            type: "p",
            text: "The first week is for looking, not for fixing. Open Today to see the day so far, then use seven-day insights and day comparison to notice the pattern behind it. Adjustments made after a week of real data tend to hold better than adjustments made on day one.",
          },
        ],
      },
    ],
  },
  {
    slug: "choosing-a-usage-mode",
    title: "Choosing a usage mode",
    category: "Getting started",
    summary:
      "Insights for understanding, Personal for your own routine, Family for a managed standard account.",
    sections: [
      {
        id: "insights",
        heading: "Insights mode",
        blocks: [
          {
            type: "p",
            text: "Insights mode records configured application usage locally and applies no restrictions. It suits anyone who wants to understand their habits before deciding whether boundaries are needed at all.",
          },
        ],
      },
      {
        id: "personal",
        heading: "Personal mode",
        blocks: [
          {
            type: "p",
            text: "Personal mode adds weekly schedules, daily limits, controlled breaks, focus sessions and temporary allowances. You remain in control of the boundaries, and optional personal protection can add a PIN so that changes are deliberate rather than impulsive.",
          },
        ],
      },
      {
        id: "family",
        heading: "Family mode",
        blocks: [
          {
            type: "p",
            text: "Family mode is designed for a family member using a standard Windows account, managed from a separate administrator account. The administrator PIN, protected policy storage and the Kvieta Guardian service work together to keep the policy in place.",
          },
          {
            type: "note",
            text: "A person with physical access and Windows administrator privileges may bypass desktop-level restrictions. Family mode is protection against casual changes, not an absolute guarantee.",
          },
        ],
      },
      {
        id: "switching",
        heading: "Changing your mind",
        blocks: [
          {
            type: "p",
            text: "Modes are a starting point, not a commitment. Many people begin in Insights, then move to Personal once they know which part of the day they want to change.",
          },
        ],
      },
    ],
  },
  {
    slug: "weekly-schedules",
    title: "Weekly schedules",
    category: "Everyday use",
    summary: "Describe how each day should feel, and keep the next scheduled plan visible.",
    sections: [
      {
        id: "what",
        heading: "What a schedule does",
        blocks: [
          {
            type: "p",
            text: "A weekly schedule describes when computer time is planned across the week. Weekdays and weekends usually deserve different shapes, and Kvieta keeps the next scheduled plan visible so a change never arrives without warning.",
          },
        ],
      },
      {
        id: "building",
        heading: "Building a schedule that holds",
        blocks: [
          {
            type: "ul",
            items: [
              "Start from the week you already have, not the week you wish you had.",
              "Leave space around the edges of a plan so small overruns are not failures.",
              "Use temporary allowances for the exceptions instead of rewriting the schedule.",
            ],
          },
        ],
      },
      {
        id: "wrap-up",
        heading: "Endings",
        blocks: [
          {
            type: "p",
            text: "Calm wrap-up actions appear 15 minutes, 5 minutes and 1 minute before a plan ends, so you can finish what you are doing rather than being interrupted.",
          },
        ],
      },
    ],
  },
  {
    slug: "daily-limits-and-application-rules",
    title: "Daily limits and application rules",
    category: "Everyday use",
    summary: "Set a daily budget, then decide how individual applications behave inside it.",
    sections: [
      {
        id: "limits",
        heading: "Daily time limits",
        blocks: [
          {
            type: "p",
            text: "A daily limit sets how much time a day is planned to hold. It works alongside the weekly schedule: the schedule says when, the limit says how much.",
          },
        ],
      },
      {
        id: "rules",
        heading: "Application rules",
        blocks: [
          {
            type: "p",
            text: "Each application can be unrestricted, limited, blocked, or available only while a plan allows it. Rules can be created directly from what you see in usage, so you do not have to hunt for an application name.",
          },
          {
            type: "ul",
            items: [
              "Unrestricted: always available.",
              "Limited: available within its own allowance.",
              "Blocked: not available.",
              "Plan-only: available while a plan allows it.",
            ],
          },
        ],
      },
      {
        id: "allowances",
        heading: "Temporary allowances",
        blocks: [
          {
            type: "p",
            text: "Days change shape. A temporary allowance grants extra time without editing the underlying plan. In Family mode, extra time is approved by the administrator.",
          },
        ],
      },
    ],
  },
  {
    slug: "focus-sessions-and-breaks",
    title: "Focus sessions and breaks",
    category: "Everyday use",
    summary:
      "Start a Quick Focus session in one step, block distractions and take controlled breaks.",
    sections: [
      {
        id: "quick-focus",
        heading: "Quick Focus",
        blocks: [
          {
            type: "p",
            text: "A Quick Focus session starts from the Today dashboard. You can define a custom length, or repeat the last focus session when the same kind of work comes round again.",
          },
        ],
      },
      {
        id: "blocking",
        heading: "Blocking during focus",
        blocks: [
          {
            type: "p",
            text: "Applications can be blocked for the duration of a focus session, so the decision to avoid them is made once, at the start, instead of repeatedly during the work.",
          },
        ],
      },
      {
        id: "breaks",
        heading: "Controlled breaks",
        blocks: [
          {
            type: "p",
            text: "Breaks are part of the plan rather than a leak in it. A controlled break has a known length and a known ending, and the same calm wrap-up actions apply.",
          },
        ],
      },
      {
        id: "reporting",
        heading: "Weekly focus reporting",
        blocks: [
          {
            type: "p",
            text: "Weekly focus reporting shows how much focused time the week actually held. It is there to inform the next week, not to grade the last one.",
          },
        ],
      },
    ],
  },
  {
    slug: "rhythm-streak",
    title: "Rhythm Streak",
    category: "Everyday use",
    summary: "Continuity that includes rest days, milestones and Rhythm Protectors.",
    sections: [
      {
        id: "how",
        heading: "How the streak works",
        blocks: [
          {
            type: "p",
            text: "The Rhythm Streak is stored locally and counts the continuity of your routine. Rest days count as part of a healthy rhythm rather than as a broken streak.",
          },
        ],
      },
      {
        id: "protectors",
        heading: "Rhythm Protectors and milestones",
        blocks: [
          {
            type: "p",
            text: "Rhythm Protectors absorb the days that do not go to plan. Milestones mark meaningful continuity, and privacy-safe weekly image cards let you keep or share a summary without exposing application details.",
          },
        ],
      },
      {
        id: "suggestions",
        heading: "Suggestions",
        blocks: [
          {
            type: "p",
            text: "Local suggestions can be applied, postponed with remind later, or hidden. Your choice persists, so a suggestion you have dismissed does not come back uninvited.",
          },
        ],
      },
    ],
  },
  {
    slug: "family-mode-and-guardian",
    title: "Family mode and Guardian",
    category: "Family and protection",
    summary:
      "Set up a separate administrator account and let the Kvieta Guardian service protect the policy.",
    sections: [
      {
        id: "accounts",
        heading: "The account model",
        blocks: [
          {
            type: "p",
            text: "Family mode assumes two Windows accounts: a standard account for the person being supported, and a separate administrator account that holds the Kvieta administrator PIN.",
          },
        ],
      },
      {
        id: "guardian",
        heading: "What Guardian does",
        blocks: [
          {
            type: "p",
            text: "The Kvieta Guardian service supervises the application and the protected policy storage. Health checks detect problems, and repair paths restore a working state. Leaving Family mode requires a verified administrator exit.",
          },
        ],
      },
      {
        id: "limits",
        heading: "Honest limitations",
        blocks: [
          {
            type: "ul",
            items: [
              "Protection is designed for standard Windows accounts.",
              "Windows administrator privileges plus physical access can bypass desktop-level restrictions.",
              `Guardian behaviour over long sessions is still being validated in ${releaseConfig.version}.`,
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "pin-and-recovery-codes",
    title: "PIN and recovery codes",
    category: "Family and protection",
    summary: "Keep the PIN usable, keep recovery codes offline, and know the local reset path.",
    sections: [
      {
        id: "pin",
        heading: "Choosing and protecting a PIN",
        blocks: [
          {
            type: "p",
            text: "The PIN protects changes to the policy. In Personal mode it is optional; in Family mode it belongs to the administrator account.",
          },
          {
            type: "note",
            text: "Never share an administrator PIN or a recovery code in an issue, a screenshot or a message.",
          },
        ],
      },
      {
        id: "recovery",
        heading: "Offline recovery codes",
        blocks: [
          {
            type: "p",
            text: "Offline recovery codes work without any network connection. Store them somewhere separate from the computer, in a place you can actually find later.",
          },
        ],
      },
      {
        id: "reset",
        heading: "Local PIN-reset approval",
        blocks: [
          {
            type: "p",
            text: "A PIN reset can be approved locally, either with an offline recovery code or, if paired, through the Kvieta Mobil companion app on your local network.",
          },
        ],
      },
    ],
  },
  {
    slug: "trusted-phone-and-local-network",
    title: "Trusted phone and Kvieta Mobil",
    category: "Family and protection",
    summary:
      "Connect Kvieta Mobil via QR code over your local network or encrypted relay to monitor sessions, approve time requests, and lock your PC.",
    sections: [
      {
        id: "what",
        heading: "What the mobile companion is",
        blocks: [
          {
            type: "p",
            text: "Kvieta Mobil is an optional companion app for Android designed to support Kvieta for Windows. It is not an independent screen-time replacement: your schedules, application rules, and guardian policies remain securely enforced on the Windows PC. Kvieta Mobil connects to the computer so you can observe usage, initiate remote breaks or lockouts, approve extra-time requests using your phone's fingerprint sensor or your PC PIN, and adjust Web Guard protection.",
          },
        ],
      },
      {
        id: "enroll",
        heading: "Pairing and revoking",
        blocks: [
          {
            type: "ol",
            items: [
              "Open Kvieta on your Windows computer and click 'Telefon Bağlama' (Phone Pairing).",
              "Open Kvieta Mobil on your Android phone and scan the displayed pairing QR code.",
              "The devices establish a direct connection over your local Wi-Fi or end-to-end encrypted relay.",
              "To remove access, click 'Eşleşmeyi Kaldır' (Revoke Phone) on the Windows computer at any time.",
            ],
          },
        ],
      },
      {
        id: "approvals",
        heading: "Approving extra-time requests",
        blocks: [
          {
            type: "p",
            text: "When a daily limit is reached on Windows, users can submit an extra-time request. If Kvieta Mobil is paired, the request appears immediately on your phone. You can approve or decline the extension using biometric authentication (fingerprint) or by entering your Windows PC administrator PIN.",
          },
        ],
      },
    ],
  },
  {
    slug: "updates-repair-and-uninstall",
    title: "Updates, repair and uninstall",
    category: "Maintenance",
    summary: "Install over an existing setup, repair a damaged state, and leave cleanly.",
    sections: [
      {
        id: "updating",
        heading: "Updating",
        blocks: [
          {
            type: "p",
            text: "To upgrade from an earlier release, install the latest Setup over your existing copy. Setup preserves existing settings, history and Guardian enrollment. From v1.0.1, pair existing manager phones again to use the new encrypted connection.",
          },
          {
            type: "p",
            text: "After installing V1, Kvieta prepares verified desktop updates in the background and installs them at the next launch once ready. The Control Center shows a What’s new notice after the update. A Guardian update shows a download notice and opens the official Setup release page.",
          },
        ],
      },
      {
        id: "repair",
        heading: "Repair",
        blocks: [
          {
            type: "p",
            text: "Open Settings and check System Health and Recovery. Restore settings recovers the last validated snapshot. Repair installation requests Windows administrator approval and uses the local installer copy when available. It preserves schedules, PIN enrollment and usage history.",
          },
        ],
      },
      {
        id: "uninstall",
        heading: "Leaving Kvieta",
        blocks: [
          {
            type: "p",
            text: "Use the Kvieta uninstall shortcut. Family mode asks for the administrator PIN. Windows then asks for administrator approval. Select whether to remove local data when prompted.",
          },
        ],
      },
    ],
  },
  {
    slug: "my-data",
    title: "Your local data",
    category: "Maintenance",
    summary:
      "Preview exports and choose which usage or rhythm data to delete, without removing your protection settings.",
    sections: [
      {
        id: "review",
        heading: "Review and export",
        blocks: [
          {
            type: "p",
            text: "Open Settings > Privacy and data > My data to review local categories, retention and date ranges. JSON and CSV previews show whether application names are included. Exported files are written only after you choose a destination.",
          },
          {
            type: "note",
            text: "Exports exclude PINs, recovery codes, keys, focus intentions and diagnostics. Review the preview before sharing a file, because application names can still reveal personal information.",
          },
        ],
      },
      {
        id: "delete",
        heading: "Choose what to delete",
        blocks: [
          {
            type: "ul",
            items: [
              "Delete detailed usage while retaining the compact Rhythm summary.",
              "Reset Rhythm Streak and Protectors while retaining raw usage.",
              "Delete all usage and rhythm data.",
            ],
          },
          {
            type: "p",
            text: "Every scope requires confirmation. These actions do not remove plans, application rules, PIN state, security identity or Guardian protection.",
          },
        ],
      },
    ],
  },
  {
    slug: "troubleshooting",
    title: "Troubleshooting",
    category: "Maintenance",
    summary: `Common ${releaseConfig.version} situations and what to include when something needs reporting.`,
    sections: [
      {
        id: "smartscreen",
        heading: "Windows shows an “Unknown publisher” warning",
        blocks: [
          {
            type: "p",
            text: "The community package is unsigned. Verify the Setup EXE against the SHA-256 file published on the release page, and do not disable Windows security features.",
          },
        ],
      },
      {
        id: "usage",
        heading: "Usage looks incomplete",
        blocks: [
          {
            type: "p",
            text: `Check whether local measurement is enabled. No observation, measured zero and an incomplete comparison period are different states. The Applications page shows measured usage grouped by application and category, including in Insights mode without rule editing. Multi-monitor and Windows lifecycle behaviour is still under validation in ${releaseConfig.version}.`,
          },
        ],
      },
      {
        id: "reporting",
        heading: "Reporting a problem",
        blocks: [
          {
            type: "p",
            text: "Use the support page and include the Kvieta version, your Windows version, the selected usage mode, the expected behaviour, the actual behaviour and clear reproduction steps.",
          },
          {
            type: "note",
            text: "Never share an administrator PIN, recovery code, private document, signing key or other secret in a report.",
          },
        ],
      },
    ],
  },
];

export function getArticle(slug: string) {
  return guideArticles.find((a) => a.slug === slug);
}
