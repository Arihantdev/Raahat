/** Show only the last 4 digits of an account number. */
export function maskAccount(last4: string | null | undefined): string {
  return last4 && /^\d{4}$/.test(last4) ? `XXXXXX${last4}` : "";
}

/** Replace any run of 5+ digits (possible account, card or phone number) in free text. */
export function scrubLongNumbers(text: string): string {
  return text.replace(/\d[\d\s-]{3,}\d/g, (m) => {
    const digits = m.replace(/\D/g, "");
    return digits.length >= 5 ? "XXXX" + digits.slice(-4) : m;
  });
}
