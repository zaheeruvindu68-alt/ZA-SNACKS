// Computes SHA-256 hex digest using Web Crypto so authorized emails are never embedded in plaintext UI code.
// Authoritative server-side enforcement is performed by Firestore Security Rules and the /admins collection.
const AUTHORIZED_ADMIN_DIGESTS = new Set([
  '1dc3b41584c5b96424a8b7eb7afd3808d32c7ac39ad89dc816c5e7ae344662f6',
  '3eed2ffad8e05f3c4e1efe5f306333f37f558881c51899e4e6a6c585fc328579',
]);

export async function isAuthorizedAdminDigest(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    return false;
  }
  const encoded = new TextEncoder().encode(normalized);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  return AUTHORIZED_ADMIN_DIGESTS.has(hex);
}
