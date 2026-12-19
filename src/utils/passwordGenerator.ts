/**
 * Generates a high-entropy, readable security password using the Web Crypto CSPRNG
 * suitable for sharing with a cafe client administrator.
 * Format: KHC-XXXX-XXXX-XXXX (mix of uppercase, lowercase, and unambiguous digits)
 */
export function generateClientSecurityPassword(): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%';
  const all = upper + lower + digits;

  const pick = (pool: string): string => {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return pool[arr[0] % pool.length];
  };

  // Guarantee at least one uppercase, lowercase, digit, and symbol across segments
  const seg1 = [pick(upper), pick(lower), pick(digits), pick(upper)].join('');
  const seg2 = [pick(lower), pick(digits), pick(all), pick(symbols)].join('');
  const seg3 = [pick(upper), pick(all), pick(lower), pick(digits)].join('');

  return `KHC-${seg1}-${seg2}-${seg3}`;
}
