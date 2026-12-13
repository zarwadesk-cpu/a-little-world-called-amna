import { createFileRoute } from "@tanstack/react-router";

import { BirthdayPage, birthdayHead } from "../components/birthday-experience";

export const Route = createFileRoute("/garden")({
  head: () =>
    birthdayHead(
      "Our Little Memory Garden · A Little World Called Amna",
      "A scrapbook garden waiting for your own favourite photographs.",
    ),
  component: () => <BirthdayPage page="garden" />,
});