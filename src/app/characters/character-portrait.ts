export function characterPortraitUrl(reference?: string): string | undefined {
  if (!reference) return undefined;
  return /^https?:\/\//i.test(reference) ? reference : `/images/${reference}`;
}
