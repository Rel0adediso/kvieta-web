/**
 * Centralized site configuration: product facts, release details and external links.
 * Everything user-facing is English; strings live in content modules so other
 * languages can be added later without touching components.
 */

export const product = {
  name: "Kvieta",
  tagline: "All in good time.",
  shortDescription:
    "A calm, local-first Windows application for understanding and managing screen time.",
  platform: "Windows x64",
} as const;

export const releaseConfig = {
  version: "v1.0.1",
  channel: "Stable community release",
  platform: "Windows x64",
  downloadUrl:
    "https://github.com/Rel0adediso/kvieta-app/releases/download/v1.0.1/Kvieta-Setup-v1.0.1.exe",
  releasePageUrl: "https://github.com/Rel0adediso/kvieta-app/releases/tag/v1.0.1",
  installerLanguages: ["English", "Turkish"],
  selfContained: true,
  signed: false,
} as const;

const mobileReleaseTag = "alpha-1.4";

export const mobileReleaseConfig = {
  version: "Alpha 1.4",
  tag: mobileReleaseTag,
  channel: "Companion preview",
  platform: "Android 8.0+ (APK)",
  downloadUrl: "/api/mobile/download",
  releasePageUrl: `https://github.com/Rel0adediso/kvieta-mobile/releases/tag/${mobileReleaseTag}`,
  repoUrl: "https://github.com/Rel0adediso/kvieta-mobile",
  role: "Companion to Kvieta for Windows",
} as const;

export const links = {
  repo: "https://github.com/Rel0adediso/kvieta-app",
  mobileRepo: "https://github.com/Rel0adediso/kvieta-mobile",
  mobileRelease: mobileReleaseConfig.releasePageUrl,
  mobileDownload: "/api/mobile/download",
  owner: "https://github.com/Rel0adediso",
  issues: "https://github.com/Rel0adediso/kvieta-app/issues",
  newIssue: "https://github.com/Rel0adediso/kvieta-app/issues/new",
  usageDocs: "https://github.com/Rel0adediso/kvieta-app/blob/main/docs/USAGE.md",
  securityDocs: "https://github.com/Rel0adediso/kvieta-app/blob/main/docs/SECURITY.md",
  supportDocs: "https://github.com/Rel0adediso/kvieta-app/blob/main/.github/SUPPORT.md",
  releaseNotes: "https://github.com/Rel0adediso/kvieta-app/blob/main/docs/RELEASE_NOTES.md",
  roadmapDocs: "https://github.com/Rel0adediso/kvieta-app/blob/main/docs/ROADMAP.md",
  contributing: "https://github.com/Rel0adediso/kvieta-app/blob/main/.github/CONTRIBUTING.md",
  license: "https://github.com/Rel0adediso/kvieta-app/blob/main/LICENSE",
  releases: "https://github.com/Rel0adediso/kvieta-app/releases",
} as const;

export const mainNav = [
  { label: "Features", to: "/features" },
  { label: "How it works", to: "/how-it-works" },
  { label: "Guide", to: "/guide" },
  { label: "About", to: "/about" },
] as const;

export const footerNav = [
  {
    title: "Product",
    links: [
      { label: "Features", to: "/features" },
      { label: "Download", to: "/download" },
      { label: "Changelog", to: "/changelog" },
      { label: "Roadmap", to: "/roadmap" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Guide", to: "/guide" },
      { label: "FAQ", to: "/faq" },
      { label: "Support", to: "/support" },
      { label: "GitHub", href: links.repo },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "About", to: "/about" },
      { label: "Contributing", href: links.contributing },
      { label: "MIT License", href: links.license },
    ],
  },
  {
    title: "Trust",
    links: [
      { label: "Privacy", to: "/privacy" },
      { label: "Security and limitations", to: "/security" },
      { label: "Site information", to: "/site-info" },
    ],
  },
] as const;

export type FooterLink = { label: string; to?: string; href?: string };
