import { releaseConfig } from "../lib/site.ts";

export type RoadmapColumn = {
  id: string;
  title: string;
  description: string;
  items: string[];
};

export const roadmapColumns: RoadmapColumn[] = [
  {
    id: "available",
    title: "Available now",
    description: `Shipped in ${releaseConfig.version} and usable today.`,
    items: [
      "Insights, Personal and Family modes",
      "Weekly schedules, daily limits and breaks",
      "Application rules and plan-only access",
      "Quick Focus sessions and calm wrap-up actions",
      "Seven-day insights and ninety-day local history",
      "Rhythm Streak, rest days and milestones",
      "Offline recovery codes and Kvieta Mobil companion pairing",
      "Guardian supervision and protected policy storage",
      "Compact setup and a guided first-launch tour",
      "Categorized application usage and interface zoom",
      "Daily goals, explained measurement and separate health indicators",
      "Local JSON/CSV export previews and scoped usage/rhythm deletion",
      "Verified startup updates and Guardian download notices",
      "Short-video protection and offline installer repair",
    ],
  },
  {
    id: "validation",
    title: "Validation in progress",
    description:
      "Implemented, but still being verified on real devices and in real Windows lifecycles.",
    items: [
      "Upgrade and repair coverage on additional Windows devices",
      "Guardian service behaviour over long sessions",
      "Multi-monitor layouts and scaling",
      "Windows lifecycle events: sleep, fast startup, sign-out and shutdown",
      "Clock rollback detection on real devices",
      "Kvieta Mobil local Wi-Fi pairing and LAN sync validation across different subnets",
    ],
  },
  {
    id: "planned",
    title: "Planned work",
    description: "Directions we intend to explore. No delivery dates are promised.",
    items: [
      "Additional optional goals and longer-term local rhythm history",
      "More detailed weekly reviews and explainable local suggestions",
      "Broader browser compatibility for existing Web Guard rules",
      "Continued accessibility work across the desktop application",
      "Signed installer packages",
    ],
  },
];
