import { createFileRoute } from "@tanstack/react-router";

import { BirthdayPage, birthdayHead } from "../components/birthday-experience";

export const Route = createFileRoute("/special")({
  head: () =>
    birthdayHead(
      "Someone Special · A Little World Called Amna",
      "A little note about the day the world welcomed Amna.",
    ),
  component: () => <BirthdayPage page="special" />,
});