import { createElement } from "react";
import { Body, Button, Html, render, Text } from "react-email";
import { expect, it } from "vitest";

// Guards the domutils override in pnpm-workspace.yaml, which plain-text rendering depends on
it("renders an email as HTML and as plain text", async () => {
  const email = createElement(
    Html,
    null,
    createElement(
      Body,
      null,
      createElement(Text, null, "Tunde, you paid ₦95,000. <b>Module 1</b> is open."),
      createElement(Button, { href: "https://example.com/learn" }, "Start module 1"),
    ),
  );
  expect(await render(email)).toContain("&lt;b&gt;Module 1&lt;/b&gt;");
  const text = await render(email, { plainText: true });
  expect(text).toContain("you paid ₦95,000");
  expect(text).toContain("https://example.com/learn");
});
