import { render } from "react-email";
import { expect, it } from "vitest";
import AccountExists from "@/emails/AccountExists";
import AdminInvite from "@/emails/AdminInvite";
import { PREVIEW } from "@/emails/EmailLayout";
import PasswordChanged from "@/emails/PasswordChanged";
import ResetPassword from "@/emails/ResetPassword";
import VerifyEmail from "@/emails/VerifyEmail";

const LONG = "Oluwaseun-Oluwadamilola".repeat(3);
const LINK = `http://localhost:3000/verify-email?token=${"a".repeat(64)}`;

const templates = (name: string) => [
  <VerifyEmail key="v" {...PREVIEW} name={name} link={LINK} />,
  <AccountExists key="a" {...PREVIEW} name={name} />,
  <ResetPassword key="r" {...PREVIEW} name={name} link={LINK} />,
  <PasswordChanged key="p" {...PREVIEW} name={name} when="14 December 2026 at 12:30" />,
  <AdminInvite key="i" {...PREVIEW} name={name} link={LINK} />,
];

it("renders every account email with a very long name, as HTML and as text", async () => {
  for (const email of templates(LONG)) {
    expect(await render(email)).toContain(LONG);
    const text = await render(email, { plainText: true });
    expect(text).toContain(LONG);
    expect(text).toContain("http://localhost:3000/");
  }
});

it("escapes a name that holds HTML", async () => {
  for (const email of templates('<img src="x">')) {
    expect(await render(email)).not.toContain('<img src="x">');
  }
});
