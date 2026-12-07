const storageKey = 'portfolio.owner-key.v1';
const encode = (b: Uint8Array) => btoa(String.fromCharCode(...b));
const decode = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derive(password: string, salt: Uint8Array) {
  const input = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    input,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}
export const enrolled = () => !!localStorage.getItem(storageKey);
export const forget = () => localStorage.removeItem(storageKey);

export async function enroll(token: string, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(password, salt);
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(token),
  );
  localStorage.setItem(
    storageKey,
    JSON.stringify({ salt: encode(salt), iv: encode(iv), encrypted: encode(new Uint8Array(encrypted)) }),
  );
}
export async function unlock(password: string) {
  const vault = JSON.parse(localStorage.getItem(storageKey)!);
  const key = await derive(password, decode(vault.salt));
  const clear = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: decode(vault.iv) },
    key,
    decode(vault.encrypted),
  );
  return new TextDecoder().decode(clear);
}
