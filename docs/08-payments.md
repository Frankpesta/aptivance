# Payments

Covers FR-PLAN-1 to 4, FR-PAY-1 to 6 and NFR-8. Paystack's hosted checkout only. No card field ever appears on our pages.

## Flow

```
Student picks a plan on /checkout/[courseSlug]
  -> payments/checkout.start (action)
       checks sign-in, course is published, plan is published, not already enrolled
       reads the price from the database
       creates a payment: status "pending", our own reference, plan snapshot
       POST https://api.paystack.co/transaction/initialize
  -> browser goes to authorization_url
  -> student pays
       |
       |-- Paystack -> POST https://<deployment>.convex.site/webhooks/paystack   the main path
       |-- Paystack -> browser returns to /checkout/return?reference=...         only shows status
       `-- cron     -> payments.reconcile                                        the safety net
                  |
                  v
       GET /transaction/verify/:reference
                  |
                  v
       payments/internal.fulfil (one mutation)
```

All three paths end in the same `fulfil` mutation, so it does not matter which arrives first, or whether all three do.

## Starting a payment

- `reference`: `apt_` and 24 random hex characters. Make it in the action. Never reuse one.
- `amount`: integer minor units. ₦45,000 is `4500000` kobo.
- `currency`: `NGN`, or `USD` only when `settings.usdEnabled` and the plan has a dollar price.
- `email`: the student's account email.
- `callback_url`: `${SITE_URL}/checkout/return`.
- `metadata`: `{ paymentId }` only. It helps when looking in Paystack's dashboard. **Never read price, plan or user from metadata when granting access.**

If Paystack does not answer within 10 seconds, mark the payment `failed` and show: "We could not reach Paystack. You have not been charged. Try again."

If the student already has a pending payment for the same plan and course from the last 30 minutes, create a new one anyway. An old checkout link can expire. If both are paid, see "Paid twice" below.

## Webhook

### The signature has changed

Paystack now signs webhooks with a `Paystack-Signature` header. The older `X-Paystack-Signature` is deprecated, and most tutorials still show only that one. Build for the new header and fall back to the old one until Aptivance's account sends the new one.

| | New | Old |
|---|---|---|
| Header | `Paystack-Signature` | `X-Paystack-Signature` |
| Format | `t=<unix seconds>,v1=<key id>:<signature>` | `<signature>` |
| Key | Signing secret, starting `whsec_`, used whole | API secret key |
| Signed text | `t`, a dot, then the raw body | The raw body |
| Algorithm | HMAC-SHA512, lower-case hex | The same |
| Age check | Refuse if `t` is over 300 seconds away | None |

During a key change there are two `v1` entries. Accept either.

```ts
// convex/payments/signature.ts
const encoder = new TextEncoder();
const MAX_AGE_SECONDS = 300;

async function hmacSha512Hex(secret: string, data: Uint8Array<ArrayBuffer>): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["sign"],
  );
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, data));
  return Array.from(signature, (b) => b.toString(16).padStart(2, "0")).join("");
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function isFromPaystack(input: {
  rawBody: Uint8Array<ArrayBuffer>;
  headers: Headers;
  signingSecret: string | undefined;
  apiSecretKey: string | undefined;
  nowSeconds: number;
}): Promise<boolean> {
  const { rawBody, headers, signingSecret, apiSecretKey, nowSeconds } = input;

  const current = headers.get("paystack-signature");
  if (current !== null) {
    // If the new header is present it must verify. Never fall back to the old one.
    if (!signingSecret) return false;
    const fields = current.split(",").map((part) => part.trim());
    const t = fields.find((f) => f.startsWith("t="))?.slice(2);
    if (!t || !/^\d+$/.test(t)) return false;
    if (Math.abs(nowSeconds - Number(t)) > MAX_AGE_SECONDS) return false;

    const prefix = encoder.encode(`${t}.`);
    const signed = new Uint8Array(prefix.length + rawBody.length);
    signed.set(prefix);
    signed.set(rawBody, prefix.length);
    const expected = await hmacSha512Hex(signingSecret, signed);
    return fields
      .filter((f) => f.startsWith("v1="))
      .some((f) => sameText(f.slice(f.lastIndexOf(":") + 1), expected));
  }

  const legacy = headers.get("x-paystack-signature");
  if (legacy === null || !apiSecretKey) return false;
  return sameText(legacy, await hmacSha512Hex(apiSecretKey, rawBody));
}
```

### Handler, in `convex/http.ts`

1. Read the body with `req.arrayBuffer()`. Verify those exact bytes before parsing.
2. If the signature is wrong, answer `401` and store nothing.
3. Call `receiveEvent` with `dedupeKey` set to `<event>:<data.id or data.reference>`. If it is already `done`, answer `200`.
4. Schedule the work with `ctx.scheduler.runAfter(0, ...)` and answer `200` straight away. In test mode Paystack waits up to 30 seconds. Do not depend on more than a few.

Paystack retries live webhooks every 3 minutes for the first 4 tries, then hourly for up to 72 hours. Repeats are normal.

| Event | Do |
|---|---|
| `charge.success` | Verify through the API, then `fulfil` |
| `refund.processed` | `applyRefund` |
| `charge.dispute.create` | Email the admin with the reply deadline. Do not change access |
| Anything else | Record it, answer `200` |

Check event names and payloads against Paystack's documentation when building this.

## Granting access

`payments/internal.fulfil({ reference, verified })` where `verified` is Paystack's verify response:

1. Load the payment by `reference`. If there is none, log it and stop.
2. If it is already `paid` or `refunded`, stop. This makes repeats safe.
3. Require `status === "success"`, and `amount` and `currency` equal to **our** row. If they differ, set the payment to `review`, email the admin, and grant nothing.
4. Set it to `paid`, with `paidAt` and `channel`.
5. Create the enrolment, or upgrade it, from `planSnapshot`. Set `expiresAt` if the plan has `accessDays`.
6. Schedule the confirmation email with the key `payment:<paymentId>`.

Steps 1 to 5 are one transaction. A student is never charged and left without a record of it.

For a plan with scope `bundle` or `all_courses`, create one enrolment for each course. For `all_courses`, publishing a new course later also enrols those students. Leave that part out until Florence asks for such a plan.

### Paid twice

If a student pays twice for the same course and plan, the second payment is set to `review` and the admin is emailed to refund it. Never add a second enrolment, and never keep the money quietly.

## The return page

`/checkout/return` watches `checkout.status` live:

| Status | Shows |
|---|---|
| `pending`, first 10 seconds | "Confirming your payment" |
| `pending`, after 10 seconds | Calls `checkout.confirm` once |
| `pending`, after 60 seconds | "This is taking longer than usual. We will email you as soon as it is confirmed. You will not be charged twice." |
| `paid` | "You are in", and a button to the first lesson |
| `failed`, `abandoned` | "The payment did not go through", and a button to try again |
| `review` | "We are checking this payment and will email you today" |

The page never treats the web address as proof of payment.

## Upgrades

`amount = newPlanPrice - amountAlreadyPaidForThisCourse`, in the same currency, where the amount paid is `amount` plus `offlineAmount` over the student's paid payments for that course. If the result is zero or less, the upgrade is not offered. If they paid in another currency, ask them to contact Aptivance. An upgrade raises `liveCreditsTotal` and keeps `liveCreditsUsed`.

## Refunds

1. The admin refunds in Paystack.
2. The webhook arrives and `applyRefund` runs.
3. Full refund of an enrolment: set it to `revoked`. Full refund of an upgrade: return to the earlier plan. Part refund: email the admin and change nothing.
4. Upcoming live sessions are cancelled and the times reopen.
5. A certificate already issued stays valid. The admin can withdraw it.

## Currencies and international cards

- By default, international cards are charged in naira. The student's bank converts it. No code is needed, only Paystack's approval on Aptivance's account.
- Being paid out in dollars is a separate approval. Paystack's help centre says a Nigerian business needs a Zenith Bank US dollar account for it. Tell Florence early, because opening one takes time.
- International payments are requested from the Preferences tab in Paystack's dashboard settings. Paystack says to expect a reply within 48 working hours.
- Never convert between currencies in code, and never add naira to dollars in a total. The dashboard shows them apart.

## Prices shown

`formatMoney(minor, currency)` in `lib/format.ts` is the only place money becomes text. `₦45,000` has no decimals when the kobo are zero. Dollars always have two when the cents are not zero.

If the admin changes a price while a student is on the checkout page, `start` compares the price the page showed with the current one and throws `PRICE_CHANGED`. The page updates and asks again.

## Tests that must exist

- A real signature passes. A changed body, an old timestamp, a wrong key and a missing header each fail.
- During a key change, either `v1` passes.
- The same `charge.success` sent 5 times creates 1 enrolment and 1 email.
- The webhook and the return page together create 1 enrolment.
- An amount that is 1 kobo short is set to `review` and grants nothing.
- A forged request to the return page with someone else's reference shows nothing.
- A full Paystack test-mode purchase, from catalogue to first lesson.
