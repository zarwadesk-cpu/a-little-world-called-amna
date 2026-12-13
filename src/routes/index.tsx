import { createFileRoute } from "@tanstack/react-router";

import { BirthdayPage, birthdayHead } from "../components/birthday-experience";

export const Route = createFileRoute("/")({
  head: () =>
    birthdayHead(
      "A Little World Called Amna · The Secret Surprise",
      "A little birthday universe made with love by Sannan for Amna.",
    ),
  component: () => <BirthdayPage page="welcome" />,
});
