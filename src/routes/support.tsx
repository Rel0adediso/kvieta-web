import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { ContactPage } from "@/components/contact-page";

export const Route = createFileRoute("/support")({
  head: () =>
    pageHead({
      title: "Support — Kvieta",
      description: "Ask for help, report a bug or share an idea with Kvieta.",
      path: "/support",
    }),
  component: () => <ContactPage kind="support" />,
});
