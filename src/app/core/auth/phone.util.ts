export function normalizeNepalPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, '');

  if (digits.length > 10 && digits.startsWith('977')) {
    return digits.slice(-10);
  }

  return digits.slice(0, 10);
}
