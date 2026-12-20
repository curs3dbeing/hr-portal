const SPECIAL_CHARACTERS = /[.*+?^${}()|[\]\\]/g;

export function escapeRegExp(value: string): string {
  return value.replace(SPECIAL_CHARACTERS, '\\$&');
}
