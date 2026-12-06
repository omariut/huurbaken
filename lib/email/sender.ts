// The From header always shows "Huurbaken" as the sender name, whatever
// EMAIL_FROM contains. Only the address is configurable: without a domain
// verified in Resend it must be onboarding@resend.dev; after verifying
// e.g. huurbaken.nl, set EMAIL_FROM=hallo@huurbaken.nl.
export const SENDER_NAME = "Huurbaken";
const DEFAULT_ADDRESS = "onboarding@resend.dev";

export function senderFrom(emailFrom: string | undefined): string {
  const raw = emailFrom?.trim() ?? "";
  // Accept "Name <addr>" or a bare "addr"; keep only the address.
  const address = (raw.match(/<([^>]+)>/)?.[1] ?? raw).trim() || DEFAULT_ADDRESS;
  return `${SENDER_NAME} <${address}>`;
}
