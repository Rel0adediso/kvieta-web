export type Mode = {
  id: "insights" | "personal" | "family";
  name: string;
  who: string;
  provides: string;
  restrictions: string;
  points: string[];
};

export const modes: Mode[] = [
  {
    id: "insights",
    name: "Insights",
    who: "People who want to understand their habits without restrictions.",
    provides:
      "Local recording of configured application usage, seven-day insights and a ninety-day history.",
    restrictions: "No restrictions are applied.",
    points: [
      "Records configured application usage locally",
      "Weekly totals, daily averages and most-used applications",
      "Day comparison and activity events",
      "Nothing is blocked or limited",
    ],
  },
  {
    id: "personal",
    name: "Personal",
    who: "People who want to build their own routine on their own computer.",
    provides:
      "Weekly schedules, daily limits, controlled breaks, focus sessions, temporary allowances and optional personal protection.",
    restrictions:
      "Choose flexible or protected personal use. Protected changes keep their authorization and delay requirements.",
    points: [
      "Weekly schedules and daily time limits",
      "Controlled breaks and Quick Focus sessions",
      "Temporary allowances when a day changes shape",
      "Optional personal protection with a PIN",
    ],
  },
  {
    id: "family",
    name: "Family",
    who: "A family member using a standard Windows account, managed from a separate administrator account.",
    provides: "Administrator PIN, protected policy storage and the Kvieta Guardian service.",
    restrictions:
      "Restrictions are applied and protected against casual changes on a standard account.",
    points: [
      "Administrator PIN and approved extra time",
      "Kvieta Guardian keeps the policy running",
      "Protected policy storage with health checks and repair paths",
      "Verified administrator exit",
    ],
  },
];

export type ComparisonRow = {
  feature: string;
  insights: string;
  personal: string;
  family: string;
};

export const modeComparison: ComparisonRow[] = [
  {
    feature: "Local usage history",
    insights: "Yes",
    personal: "Yes",
    family: "Yes",
  },
  {
    feature: "Seven-day insights and 90-day history",
    insights: "Yes",
    personal: "Yes",
    family: "Yes",
  },
  { feature: "Weekly schedules", insights: "No", personal: "Yes", family: "Yes" },
  { feature: "Daily time limits", insights: "No", personal: "Yes", family: "Yes" },
  {
    feature: "Application rules (blocked, limited, unrestricted)",
    insights: "No",
    personal: "Yes",
    family: "Yes",
  },
  {
    feature: "Quick Focus sessions and breaks",
    insights: "No",
    personal: "Yes",
    family: "Yes",
  },
  {
    feature: "Temporary allowances",
    insights: "No",
    personal: "Yes",
    family: "Yes",
  },
  {
    feature: "Administrator-approved extra time",
    insights: "No",
    personal: "In protected use",
    family: "Yes",
  },
  {
    feature: "Personal protection PIN",
    insights: "No",
    personal: "Optional",
    family: "Administrator PIN",
  },
  {
    feature: "Kvieta Guardian supervision",
    insights: "No",
    personal: "In protected use",
    family: "Yes",
  },
  {
    feature: "Offline recovery codes",
    insights: "Not needed",
    personal: "Yes",
    family: "Yes",
  },
  {
    feature: "Optional trusted phone",
    insights: "Not needed",
    personal: "Yes",
    family: "Yes",
  },
];
