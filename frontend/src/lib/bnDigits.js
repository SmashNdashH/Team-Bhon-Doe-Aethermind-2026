const BANGLA_DIGITS = '০১২৩৪৫৬৭৮৯'

// Replace ASCII digits with Bangla digits; every other character is kept as-is.
export function toBanglaDigits(value) {
  return String(value).replace(/[0-9]/g, (d) => BANGLA_DIGITS[Number(d)])
}
