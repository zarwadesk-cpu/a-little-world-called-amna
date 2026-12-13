import { createFileRoute } from "@tanstack/react-router";

import { BirthdayPage, birthdayHead } from "../components/birthday-experience";

export const Route = createFileRoute("/quiz")({
  head: () =>
    birthdayHead(
      "A Little Quiz for Amna · A Little World Called Amna",
      "A playful, all-love quiz made just for Amna.",
    ),
  component: () => <BirthdayPage page="quiz" />,
});