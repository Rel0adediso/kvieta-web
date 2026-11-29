import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { ContactPage } from "@/components/contact-page";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead({
      title: "Contact — Kvieta",
      description: "Get in touch with the person behind Kvieta.",
      path: "/contact",
    }),
  component: () => <ContactPage kind="contact" />,
});
