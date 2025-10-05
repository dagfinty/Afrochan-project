export async function hashFile(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

export function generateDID(): string {
  const randomHex = Array.from(crypto.getRandomValues(new Uint8Array(20)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  return `did:docv:0x${randomHex}`;
}

export function generateHederaTxId(): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `0.0.${random}@${timestamp}.${Math.floor(Math.random() * 1000000000)}`;
}

export function shortenHash(hash: string, length: number = 12): string {
  if (hash.length <= length * 2) return hash;
  return `${hash.slice(0, length)}...${hash.slice(-length)}`;
}
