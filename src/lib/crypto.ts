/*import CryptoJS from 'crypto-js';

const secret = process.env.NEXT_PUBLIC_ENCRYPTION_SECRET ?? 'secret-key';

export const encrypt = (text: string) => {
  if (typeof text !== 'string') return '';
  return CryptoJS.AES.encrypt(text, secret).toString();
};

export const decrypt = (ciphertext: string) => {
  if (typeof ciphertext !== 'string') return '';
  const bytes = CryptoJS.AES.decrypt(ciphertext, secret);
  return bytes.toString(CryptoJS.enc.Utf8);
};*/

const secret = process.env.NEXT_PUBLIC_ENCRYPTION_SECRET ?? 'secret-key';

// Helper function to derive a key from the secret string
async function getKey() {
  const keyData = new TextEncoder().encode(secret);
  const keyHash = await crypto.subtle.digest('SHA-256', keyData);
  return await crypto.subtle.importKey(
    'raw',
    keyHash,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export const encrypt = async (text: string) => {
  if (typeof text !== 'string' || text === '') return '';

  const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV
  const key = await getKey();
  const encodedText = new TextEncoder().encode(text);

  const encryptedData = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encodedText
  );

  // Combine IV and encrypted data for storage
  const combined = new Uint8Array(iv.length + encryptedData.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encryptedData), iv.length);

  // Return as a base64 string for easier storage
  return btoa(String.fromCharCode.apply(null, Array.from(combined)));
};

export const decrypt = async (ciphertext: string) => {
  if (typeof ciphertext !== 'string' || ciphertext === '') return '';

  try {
    const combined = new Uint8Array(
      atob(ciphertext)
        .split('')
        .map((char) => char.charCodeAt(0))
    );

    const iv = combined.slice(0, 12);
    const encryptedData = combined.slice(12);

    const key = await getKey();
    const decryptedData = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      encryptedData
    );

    return new TextDecoder().decode(decryptedData);
  } catch (error) {
    console.error('Decryption failed:', error);
    return '';
  }
};