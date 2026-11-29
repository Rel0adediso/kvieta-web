export type ReleaseEntry = {
  version: string;
  status: string;
  summary: string;
  sections: { title: string; items: string[] }[];
};

export const releases: ReleaseEntry[] = [
  {
    version: "v1.0.1",
    status: "Stable Windows release",
    summary:
      "Kvieta v1.0.1 strengthens Guardian protection, installer repair and manager phone connections.",
    sections: [
      {
        title: "Security and migration",
        items: [
          "Guardian service permissions and installer recovery were hardened",
          "Manager phones use an encrypted connection and need to be paired again once",
          "Windows tests verified upgrades from Alpha 6.5, the 7.0.0 preview and the published 7.0.1 build",
        ],
      },
    ],
  },
  {
    version: "v1.0.0",
    status: "Stable Windows release",
    summary:
      "Kvieta v1.0.0 brings a redesigned bilingual Control Center, verified startup updates, and Windows installer recovery improvements.",
    sections: [
      {
        title: "Dashboard and Web Guard",
        items: [
          "Redesigned Today dashboard and clearer local application usage insights",
          "Short-video protection for supported YouTube, Instagram, Facebook and TikTok pages",
          "Browser policy cleanup preserves unrelated settings that Kvieta can identify",
        ],
      },
      {
        title: "Updates and recovery",
        items: [
          "Verified desktop updates install on the next launch once downloaded, with a What’s new notice afterward",
          "Guardian updates display a download notice and use the guided Setup",
          "Windows tests verified upgrades from Alpha 6.5 and 7.0.0 previews, offline repair, and uninstall",
        ],
      },
      {
        title: "Family and mobile",
        items: [
          "Family limits and remote locks persist across restarts and day changes",
          "New Family policy commands require a compatible Kvieta Mobil version",
        ],
      },
    ],
  },
  {
    version: "Alpha 6.5",
    status: "Previous preview",
    summary:
      "Alpha 6.5 introduces an in-app automatic update engine, deep Windows kernel-level process protection against termination, lock screen Task Manager suppression, Safe Mode persistence, and DNS-over-HTTPS bypass prevention.",
    sections: [
      {
        title: "In-App Auto Updater",
        items: [
          "Direct background download of updates from GitHub Releases with Authenticode digital signature verification",
          "Real-time download progress display and one-click passive install & restart",
        ],
      },
      {
        title: "Anti-Tamper & Escape Path Hardening",
        items: [
          "Windows kernel DACL process hardening denying termination and suspension from Task Manager and taskkill",
          "Lock screen Task Manager suppression (DisableTaskMgr) preventing Ctrl+Shift+Esc bypasses",
          "Guardian service SafeBoot registration and clean boot detection for Windows Safe Mode enforcement",
          "Chrome & Edge Group Policy enforcement blocking DNS-over-HTTPS (DoH) bypasses of hosts filters",
        ],
      },
      {
        title: "Bug Fixes & Security Hardening",
        items: [
          "Resolved Android companion version comparison loop in MobileUpdateChecker",
          "Fixed remote session resume flickering loop when daily limits are expired",
          "Updated Cloudflare companion relay and web packages resolving upstream security advisories",
        ],
      },
      {
        title: "Installation and packages",
        items: [
          "Self-contained 64-bit installer (Kvieta-Setup-alpha-6.5.exe) available on GitHub",
          "Seamless in-place upgrade preserving settings, history, and policy",
        ],
      },
    ],
  },
  {
    version: "Alpha 6.4",
    status: "Previous preview",
    summary:
      "Alpha 6.4 introduces seamless integration with the Kvieta Mobil Android companion, real-time remote lock and break synchronization, biometric & PIN-based extra-time request approvals, and refined interface polish.",
    sections: [
      {
        title: "Kvieta Mobil companion integration",
        items: [
          "Prominent phone companion pairing card and real-time status on the Windows dashboard",
          "One-tap remote lock and break execution between Android and PC with instant state feedback",
          "Biometric and PIN extra-time approval protocol, allowing extension approvals directly from mobile",
          "Secure local Wi-Fi and end-to-end encrypted relay communication without cloud accounts",
        ],
      },
      {
        title: "Desktop responsiveness and polish",
        items: [
          "Smooth transition animations and visual feedback matching Kvieta's calm design language",
          "Resilient pairing protocol with QR code display and quick revocation controls",
          "Robust socket reconnection handling and graceful network fallback",
        ],
      },
      {
        title: "Installation and packages",
        items: [
          "Self-contained 64-bit installer (Kvieta-Setup-alpha-6.4.exe) available on GitHub",
          "Automatic migration and preserved settings for in-place upgrades",
        ],
      },
    ],
  },
  {
    version: "Kvieta Mobil Alpha 1.3",
    status: "Companion preview",
    summary:
      "Alpha 1.3 introduces instant push notifications powered by Firebase Cloud Messaging (FCM). Extra-time requests and session updates now arrive immediately even when the device is locked or the app is closed.",
    sections: [
      {
        title: "Instant notifications",
        items: [
          "Firebase Cloud Messaging integration for sub-second push delivery",
          "One-tap approval and rejection actions directly from notification drawer",
          "Automated device token synchronization with Cloudflare Relay",
        ],
      },
    ],
  },
  {
    version: "Kvieta Mobil Alpha 1.2",
    status: "Companion preview",
    summary:
      "Alpha 1.2 adds automated in-app update checking against GitHub Releases, RSA-4096 production release signing (V1-V4), and stability enhancements for remote relay pairing.",
    sections: [
      {
        title: "Updates and security",
        items: [
          "Zero-cost in-app update checker querying GitHub Releases API",
          "Automated release builds with V1-V4 APK signing and 4096-bit RSA keys",
          "Faster relay decision synchronization and room rotation on reconnect",
        ],
      },
    ],
  },
  {
    version: "Kvieta Mobil Alpha 1.1",
    status: "Companion preview",
    summary:
      "The inaugural release of Kvieta Mobil for Android: a calm, local-first companion application for your Windows setup.",
    sections: [
      {
        title: "Companion capabilities",
        items: [
          "Live today dashboard: view remaining computer time and categorized app usage from your phone",
          "One-tap remote session control: lock PC, start a rest break, or resume session",
          "Biometric (fingerprint) and Windows PIN extra-time approvals with calm confirmation dialogs",
          "Web Guard remote controls to manage restricted sites",
          "Direct QR-code pairing over local Wi-Fi or encrypted relay with zero cloud storage",
        ],
      },
      {
        title: "Package and availability",
        items: [
          "Direct APK download (kvieta-mobile-alpha-1.1.apk) on GitHub Releases",
          "Compatible with Android 8.0 (Oreo) and newer",
          "Open source repository on GitHub under the MIT License",
        ],
      },
    ],
  },
  {
    version: "Alpha 5",
    status: "Previous community preview",
    summary:
      "Alpha 5 refreshed the desktop experience and brought pre-v1 reliability work into one Windows preview.",
    sections: [
      {
        title: "Today and applications",
        items: [
          "A richer Today dashboard with clearer hierarchy and real usage summaries",
          "Category, most-used application and recent-rise insights",
          "Compact application lists with direct timer and rule actions",
        ],
      },
      {
        title: "Planning and interaction",
        items: [
          "One aligned weekly-plan surface for every day",
          "Equal-height, consistently aligned application timer choices",
          "Double-click confirmation for usage mode and Personal protection level",
        ],
      },
      {
        title: "Reliability",
        items: [
          "Family startup opens only the intended lock or session surface",
          "Application identity and selected categories remain stable across refreshes",
          "Temporary allowances and repeated icon lookups follow safer paths",
        ],
      },
      {
        title: "Installation and validation",
        items: [
          "In-place updates are intended to preserve settings, history and recovery material",
          "Setup, MSI, SHA-256 files and the release manifest are available on GitHub",
          "Live phone enrollment and the full Windows upgrade, display and protection lifecycle still need field validation",
        ],
      },
    ],
  },
  {
    version: "Alpha 4.2",
    status: "Previous community preview",
    summary:
      "Alpha 4.2 improved setup, guided onboarding and everyday navigation while remaining an unsigned Windows x64 community preview.",
    sections: [
      {
        title: "Setup and onboarding",
        items: [
          "Compact, resizable setup with scrolling for smaller screens",
          "Readable recovery-code tiles with copy and file export",
          "A guided first-launch tour with Back, Next and Skip; reopen it with ? or F1",
        ],
      },
      {
        title: "Everyday use",
        items: [
          "Today emphasizes remaining time, measured usage and the next plan",
          "Applications groups today's measured usage by application and category",
          "Reorganized Settings, responsive cards and persistent 100–150% interface zoom",
        ],
      },
    ],
  },
  {
    version: "Alpha 4",
    status: "Previous community preview",
    summary:
      "Alpha 4 adds clearer measurement, daily goals, explainable policy states and control over local data.",
    sections: [
      {
        title: "Clarity and focus",
        items: [
          "Distinguishes missing observations, measured zero and incomplete comparison periods",
          "Daily goals, a seven-day rhythm strip and suggestions with an explained basis",
          "Separate outcomes for completed and early-ended focus sessions",
        ],
      },
      {
        title: "Local control and recovery",
        items: [
          "My data offers JSON/CSV export previews and separate usage and rhythm deletion scopes",
          "Separate measurement, Guardian and local-save health indicators",
          "Policy outcome explanations and recovery-code acknowledgement for first-time Family setup",
        ],
      },
    ],
  },
  {
    version: "Alpha 3",
    status: "Previous community preview",
    summary:
      "Alpha 3 focuses on a calmer first hour with Kvieta: a purpose-led setup, a redesigned Today experience and focus actions that take one step instead of several.",
    sections: [
      {
        title: "Setup",
        items: [
          "Purpose-led setup that starts from what you want to change",
          "Five editable starting templates",
        ],
      },
      {
        title: "Today and insights",
        items: [
          "Redesigned Today experience",
          "Top applications",
          "Day comparison",
          "Next plan shown alongside today’s usage",
        ],
      },
      {
        title: "Focus and rules",
        items: [
          "Custom Quick Focus sessions",
          "Repeat-last-focus action",
          "Direct application-rule creation",
          "Calm wrap-up actions at 15 minutes, 5 minutes and 1 minute",
        ],
      },
      {
        title: "Rhythm",
        items: [
          "Rhythm Streak with rest days and milestones",
          "Privacy-safe weekly image cards",
          "Persistent suggestion controls: apply, remind later, hide",
        ],
      },
    ],
  },
];

export const changelogNote =
  "These summaries follow the project's release notes. Full history, package details and known limitations are available on GitHub.";
