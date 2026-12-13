import { createFileRoute } from "@tanstack/react-router";

import { BirthdayPage, birthdayHead } from "../components/birthday-experience";

export const Route = createFileRoute("/letter")({
  head: () =>
    birthdayHead(
      "A Letter from Sannan · A Little World Called Amna",
      "A heartfelt birthday letter for Amna, written with love by Sannan.",
    ),
  component: () => <BirthdayPage page="letter" />,
});