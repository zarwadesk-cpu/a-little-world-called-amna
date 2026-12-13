import { createFileRoute } from "@tanstack/react-router";

import { BirthdayPage, birthdayHead } from "../components/birthday-experience";

export const Route = createFileRoute("/final")({
  head: () =>
    birthdayHead(
      "Happy Birthday Meri Jaan Amna! · A Little World Called Amna",
      "A final birthday dua, wrapped in love from Sannan to Amna.",
    ),
  component: () => <BirthdayPage page="final" />,
});