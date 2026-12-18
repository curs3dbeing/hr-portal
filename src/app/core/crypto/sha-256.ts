const HEX_RADIX = 16;
const HEX_LENGTH_PER_BYTE = 2;

export async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);

  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(HEX_RADIX).padStart(HEX_LENGTH_PER_BYTE, '0'),
  ).join('');
}
