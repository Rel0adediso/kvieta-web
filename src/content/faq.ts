import { releaseConfig } from "../lib/site.ts";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  category: "Basics" | "Modes" | "Privacy" | "Installing" | "Support";
};

export function faqQuestionId(faq: FaqItem) {
  return faq.id === faq.category.toLowerCase() ? `question-${faq.id}` : faq.id;
}

export const faqs: FaqItem[] = [
  {
    id: "what-is-kvieta",
    category: "Basics",
    question: "What is Kvieta?",
    answer:
      "Kvieta is a Windows desktop application for understanding and managing screen time. It shows how your time is spent, helps you plan schedules, limits, breaks and focus sessions, and keeps that information on your own device.",
  },
  {
    id: "account",
    category: "Basics",
    question: "Do I need an account?",
    answer:
      "No. Kvieta does not require a Kvieta account, a subscription or a cloud service. You install it and start using it.",
  },
  {
    id: "data-storage",
    category: "Privacy",
    question: "Where is my data stored?",
    answer:
      "Plans, rules, usage history, credentials, recovery data and diagnostics stay on the Windows device by default. Usage history is not sent to a Kvieta service.",
  },
  {
    id: "platform",
    category: "Basics",
    question: "Which platform does Kvieta support?",
    answer:
      "Kvieta is built for Windows x64. It also offers Kvieta Mobil, an optional companion app for Android (8.0+) to remotely monitor usage, pause or lock sessions, and approve extra-time requests.",
  },
  {
    id: "insights-blocking",
    category: "Modes",
    question: "Does Insights mode block applications?",
    answer:
      "No. Insights mode only records configured application usage locally so you can understand your habits. Nothing is blocked or limited.",
  },
  {
    id: "personal-vs-family",
    category: "Modes",
    question: "What is the difference between Personal and Family mode?",
    answer:
      "Personal mode is for your own routine: you set the boundaries and you can adjust them. Family mode is for a family member using a standard Windows account, where an administrator account holds the PIN and the Kvieta Guardian service protects the policy.",
  },
  {
    id: "phone-companion",
    category: "Privacy",
    question: "How does the Kvieta Mobil companion work?",
    answer:
      "Kvieta Mobil connects directly over your local Wi-Fi network or through an end-to-end encrypted relay. It acts as an optional companion to your Windows PC — your usage data and screen time policies remain on your computer, with no cloud account required.",
  },
  {
    id: "updates",
    category: "Basics",
    question: "How do Kvieta updates work?",
    answer: "Install V1 manually over older previews. Verified desktop-only updates install at the next launch once downloaded. If an update includes Guardian changes, Kvieta offers a link to the latest Setup.",
  },
  {
    id: "smartscreen",
    category: "Installing",
    question: "Why might Windows SmartScreen show a warning?",
    answer:
      "The community package is intentionally unsigned, so Windows may show an “Unknown publisher” warning. You can verify the Setup EXE with the SHA-256 file published on the release page before running it. Do not disable Windows security features.",
  },
  {
    id: "support",
    category: "Support",
    question: "How can I get support?",
    answer:
      "Start on the support page to ask for help, report a bug or suggest an idea. You can also check the guide and release notes for known behaviour.",
  },
  {
    id: "existing-install",
    category: "Installing",
    question: `Can I install ${releaseConfig.version} over an existing Kvieta installation?`,
    answer: `Yes. ${releaseConfig.version} is designed to install over an existing installation while preserving settings, usage history, recovery material and protected policy.`,
  },
  {
    id: "bypass",
    category: "Modes",
    question: "Can Kvieta be bypassed?",
    answer:
      "Family protection is primarily designed for standard Windows accounts. A person with physical access and Windows administrator privileges may bypass desktop-level restrictions. Kvieta does not promise absolute protection.",
  },
];

export const homeFaqIds = [
  "what-is-kvieta",
  "account",
  "data-storage",
  "platform",
  "insights-blocking",
  "personal-vs-family",
  "phone-companion",
  "updates",
  "smartscreen",
  "support",
];
