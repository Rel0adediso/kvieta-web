export type FeatureGroup = {
  id: string;
  title: string;
  need: string;
  behavior: string;
  items: string[];
  guideSlug: string;
  guideLabel: string;
};

export const featureGroups: FeatureGroup[] = [
  {
    id: "awareness",
    title: "Awareness and usage history",
    need: "You want to see where your computer time actually goes, without judgement.",
    behavior:
      "Kvieta records configured application usage on the device and turns it into a readable picture of your day and week.",
    items: [
      "Today dashboard",
      "Seven-day insights",
      "Ninety-day local usage history",
      "Weekly totals and daily averages",
      "Most-used applications",
      "Day comparison",
      "Activity events",
      "Categorized application usage",
      "Clear distinctions between missing data and measured zero",
    ],
    guideSlug: "choosing-a-usage-mode",
    guideLabel: "Choosing a usage mode",
  },
  {
    id: "planning",
    title: "Planning and time management",
    need: "Different days need different boundaries.",
    behavior:
      "Weekly schedules and daily limits describe how a day should feel, and the next scheduled plan is always visible.",
    items: [
      "Weekly schedules",
      "Daily time limits",
      "Next scheduled plan",
      "Temporary allowances",
      "Administrator-approved extra time",
      "Five editable setup templates",
      "Guided first-launch tour",
    ],
    guideSlug: "weekly-schedules",
    guideLabel: "Weekly schedules",
  },
  {
    id: "app-rules",
    title: "Application rules",
    need: "Not every application deserves the same boundary.",
    behavior:
      "Each application can be unrestricted, limited, blocked, or available only while a plan allows it.",
    items: [
      "Blocked, limited and unrestricted application rules",
      "Plan-only application access",
      "Blocking applications during focus sessions",
      "Direct application-rule creation from usage",
    ],
    guideSlug: "daily-limits-and-application-rules",
    guideLabel: "Daily limits and application rules",
  },
  {
    id: "web-guard",
    title: "Web Guard and short videos",
    need: "You want fewer distracting sites and short-video loops during a session.",
    behavior:
      "Web Guard applies site rules on Windows. Short-video protection covers supported Shorts, Reels and TikTok pages. Restart open browsers after changing the short-video setting.",
    items: [
      "Site rules and SafeSearch where supported",
      "Short-video protection for supported pages",
      "Browser policy cleanup on supported configurations",
    ],
    guideSlug: "daily-limits-and-application-rules",
    guideLabel: "Daily limits and application rules",
  },
  {
    id: "focus",
    title: "Focus and breaks",
    need: "Starting is easier when the decision is small.",
    behavior:
      "Quick Focus sessions begin in one step, breaks are controlled, and endings are announced calmly.",
    items: [
      "Custom Quick Focus sessions",
      "Repeat-last-focus action",
      "Controlled breaks",
      "Calm 15-minute, 5-minute and 1-minute wrap-up actions",
      "Weekly focus reporting",
      "Separate completed and early-ended focus outcomes",
    ],
    guideSlug: "focus-sessions-and-breaks",
    guideLabel: "Focus sessions and breaks",
  },
  {
    id: "rhythm",
    title: "Rhythm and continuity",
    need: "A routine should survive an imperfect week.",
    behavior:
      "The local Rhythm Streak counts continuity, and rest days are part of it rather than a failure.",
    items: [
      "Local Rhythm Streak",
      "Rest days",
      "Milestones",
      "Rhythm Protectors",
      "Privacy-safe weekly image cards",
      "Apply, remind later and hide controls for local suggestions",
      "Mode-appropriate daily goals and a seven-day rhythm strip",
    ],
    guideSlug: "rhythm-streak",
    guideLabel: "Rhythm Streak",
  },
  {
    id: "family",
    title: "Family protection",
    need: "A family setup needs boundaries that a standard account cannot quietly undo.",
    behavior:
      "An administrator account holds the PIN, and the Kvieta Guardian service keeps the policy running on the managed account.",
    items: [
      "Administrator PIN",
      "Guardian supervision",
      "Protected policy storage",
      "Health checks and repair paths",
      "Verified administrator exit",
    ],
    guideSlug: "family-mode-and-guardian",
    guideLabel: "Family mode and Guardian",
  },
  {
    id: "recovery",
    title: "Recovery and trusted phone",
    need: "A forgotten PIN should not end the setup.",
    behavior:
      "Offline recovery codes work without any network, and an optional trusted phone can approve a local PIN reset.",
    items: [
      "Offline recovery codes",
      "Optional trusted-phone enrollment",
      "QR transfer",
      "Trusted-phone revocation",
      "Local PIN-reset approval",
    ],
    guideSlug: "pin-and-recovery-codes",
    guideLabel: "PIN and recovery codes",
  },
  {
    id: "resilience",
    title: "Local data and resilience",
    need: "Local data has to survive crashes, updates and unexpected shutdowns.",
    behavior: "Saves are atomic, backups are kept, and Kvieta notices when something looks wrong.",
    items: [
      "Atomic saves",
      "Last-known-good backups",
      "Corruption recovery",
      "Clock rollback detection",
      "Concurrent-write protection",
      "Local JSON/CSV export previews",
      "Separate usage and rhythm deletion controls",
    ],
    guideSlug: "updates-repair-and-uninstall",
    guideLabel: "Updates, repair and uninstall",
  },
];
