/** Shows a Nigerian number as 0803 123 4567, also when it was saved as +234... */
export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^234(?=\d{10}$)/, "0").slice(0, 11);
  if (digits.length > 7) return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  return digits.length > 4 ? `${digits.slice(0, 4)} ${digits.slice(4)}` : digits;
}

export const isPhone = (value: string) => /^0?[789]\d{9}$/.test(value.replace(/\D/g, ""));

/** 0803 123 4567 or 803 123 4567 becomes +2348031234567, the form the backend accepts. */
export const toInternationalPhone = (phone: string) => `+234${phone.replace(/\D/g, "").replace(/^0/, "")}`;
