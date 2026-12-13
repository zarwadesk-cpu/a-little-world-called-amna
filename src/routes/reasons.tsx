import { createFileRoute } from "@tanstack/react-router";

import { BirthdayPage, birthdayHead } from "../components/birthday-experience";

export const Route = createFileRoute("/reasons")({
  head: () =>
    birthdayHead(
      "Why Amna Is So Special · A Little World Called Amna",
      "Seven little reasons Amna makes Sannan's world brighter.",
    ),
  component: () => <BirthdayPage page="reasons" />,
});