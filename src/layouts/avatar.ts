export function avatarText(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '?';
  const digits = trimmed.match(/\d+$/);
  if (digits) return digits[0];
  const words = trimmed.split(/\s+/);
  return words
    .slice(-2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

export function avatarHue(name: string): number {
  return ([...name].reduce((total, ch) => total + ch.charCodeAt(0), 0) * 47) % 360;
}
