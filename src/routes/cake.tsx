import { createFileRoute } from "@tanstack/react-router";

import { BirthdayPage, birthdayHead } from "../components/birthday-experience";

export const Route = createFileRoute("/cake")({
  head: () =>
    birthdayHead(
      "Make a Wish, Amna · A Little World Called Amna",
      "A little cake, a few candles, and a very big birthday wish.",
    ),
  component: () => <BirthdayPage page="cake" />,
});