export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');

  if (digits.length !== 12 || !digits.startsWith('375')) {
    return raw.trim();
  }

  const rest = digits.slice(3);
  const operator = rest.slice(0, 2);
  const part1 = rest.slice(2, 5);
  const part2 = rest.slice(5, 7);
  const part3 = rest.slice(7, 9);

  return `+${digits.slice(0, 3)} ${operator} ${part1}-${part2}-${part3}`;
}
