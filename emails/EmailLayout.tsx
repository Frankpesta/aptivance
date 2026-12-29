import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "react-email";
import type { ReactNode } from "react";

// Email apps do not read CSS variables, so the brand colours are written out here
const KOLA = "#46122F";
const INK = "#24121C";
const INK_SOFT = "#59414D";
const LINE = "#E9DBE0";
const FONT = "'Familjen Grotesk', 'Trebuchet MS', Arial, sans-serif";

export type EmailBase = {
  siteUrl: string;
  supportEmail: string;
};

type EmailLayoutProps = EmailBase & {
  /** Shown beside the subject in the inbox */
  preview: string;
  /** Why this person received it */
  reason: string;
  children: ReactNode;
};

export function EmailLayout({
  siteUrl,
  supportEmail,
  preview,
  reason,
  children,
}: EmailLayoutProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ margin: 0, backgroundColor: "#FFFFFF", fontFamily: FONT, color: INK }}>
        <Container style={{ maxWidth: 600, margin: "0 auto", padding: "32px 20px" }}>
          <Img
            src={`${siteUrl}/email/logo.png`}
            alt="Aptivance"
            width={150}
            height={30}
            style={{ display: "block", marginBottom: 28 }}
          />
          {children}
          <Hr style={{ borderColor: LINE, margin: "36px 0 16px" }} />
          <Text style={{ fontSize: 14, lineHeight: "21px", color: INK_SOFT, margin: 0 }}>
            {reason} Questions? Write to{" "}
            <Link href={`mailto:${supportEmail}`} style={{ color: KOLA }}>
              {supportEmail}
            </Link>
            .
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

/** The first line says the news. */
export function Lead({ children }: { children: ReactNode }) {
  return (
    <Text style={{ fontSize: 22, lineHeight: "30px", fontWeight: 700, color: KOLA, margin: 0 }}>
      {children}
    </Text>
  );
}

export function Line({ children }: { children: ReactNode }) {
  return <Text style={{ fontSize: 17, lineHeight: "26px", margin: "16px 0 0" }}>{children}</Text>;
}

/** One for each email, with the full address under it for apps that block buttons. */
export function Action({ href, children }: { href: string; children: string }) {
  return (
    <Section style={{ marginTop: 28 }}>
      <Button
        href={href}
        style={{
          backgroundColor: KOLA,
          color: "#FFFFFF",
          fontSize: 17,
          lineHeight: "22px",
          fontWeight: 600,
          padding: "13px 24px",
          borderRadius: 4,
          textDecoration: "none",
        }}
      >
        {children}
      </Button>
      <Text style={{ fontSize: 14, lineHeight: "21px", color: INK_SOFT, margin: "18px 0 0" }}>
        Or paste this address into your browser:
        <br />
        <Link href={href} style={{ color: KOLA, wordBreak: "break-all" }}>
          {href}
        </Link>
      </Text>
    </Section>
  );
}

/** For `pnpm email` previews only. */
export const PREVIEW: EmailBase = {
  siteUrl: "http://localhost:3000",
  supportEmail: "support@example.com",
};
