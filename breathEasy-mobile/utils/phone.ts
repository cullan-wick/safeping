/** Strip everything except digits */
export function stripNonDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/** Format a digit-only string as (XXX) XXX-XXXX */
export function formatPhone(digits: string): string {
  const d = digits.slice(0, 10);
  if (d.length <= 3) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/** Returns true when exactly 10 digits are present */
export function isValidPhone(value: string): boolean {
  return stripNonDigits(value).length === 10;
}
