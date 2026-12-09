# ZA SNACKS Security Specification

## 1. Data Invariants
1. **Menu Integrity**: Only verified administrators (`zaheeruvindu68@gmail.com` or `buddikasamadi35@gmail.com` with `email_verified == true`, or an existing verified `/admins/{uid}` record) can create, update, or delete `/menuItems/{itemId}` documents. Public visitors have read-only access.
2. **Contact Settings Protection**: Only verified administrators can update `/settings/contact`. Public visitors can `get` `/settings/contact` to view business phone, WhatsApp, email, and hours, and cannot `list` or delete settings documents.
3. **No Privilege Escalation on Registration**: Public users creating `/users/{userId}` can only assign `role: "customer"` and must match `request.auth.uid == userId`. Users cannot mutate `role`, `uid`, or `createdAt` after creation.
4. **Admin Isolation**: Only the two verified authorized admin email accounts (`email_verified == true`) can create or update their `/admins/{adminUid}` record, and `adminUid` must match `request.auth.uid`.
5. **PII Isolation on Inquiries & Profiles**: `/contactMessages/{messageId}` allows validated public creation with `status == "new"` and `createdAt == request.time`, while `get`, `list`, `update`, and `delete` are strictly restricted to verified admins. `/users/{userId}` reads are restricted strictly to the owning user or verified admins.
6. **Temporal & Volumetric Integrity**: Every `createdAt` and `updatedAt` field must equal `request.time`. Every string field has strict `.size()` bounds and document IDs match `^[a-zA-Z0-9_-]+$`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Menu Write**: Anonymous user attempts `setDoc('/menuItems/chicken-rotti', { name: 'Free Snack', priceBhd: 0 })`.
2. **Customer Menu Modification**: Signed-in non-admin customer attempts `updateDoc('/menuItems/chicken-rotti', { priceBhd: 0.001 })`.
3. **Unverified Admin Email Spoof**: User with `email: 'zaheeruvindu68@gmail.com'` and `email_verified: false` attempts to write `/menuItems/test` or `/admins/{uid}`.
4. **Customer Self-Promotion via User Profile**: Public user attempts `setDoc('/users/{uid}', { ..., role: 'admin' })`.
5. **Role Escalation Update**: Existing customer attempts `updateDoc('/users/{uid}', { role: 'admin' })`.
6. **Direct Admin Record Forgery**: Non-admin user attempts `setDoc('/admins/{uid}', { uid, email: 'attacker@example.com', role: 'admin', createdAt: serverTimestamp() })`.
7. **Shadow Field Injection on Menu**: Admin attempts `setDoc('/menuItems/item1', { ..., shadowField: true })` (blocked by `hasOnly`).
8. **Shadow Field Injection on Contact Message**: Visitor submits `/contactMessages/msg1` with `status: 'read'` or an extra `isVerified: true` field.
9. **PII Scraping on Contact Messages**: Unauthenticated or non-admin user attempts `getDocs('/contactMessages')`.
10. **PII Scraping on Users Collection**: Signed-in customer attempts `getDocs('/users')` or `getDoc('/users/otherUserId')`.
11. **Timestamp Forgery**: Visitor submits `/contactMessages/msg2` with a backdated `createdAt` instead of `request.time`.
12. **ID Poisoning / Resource Exhaustion**: Attacker attempts write to `/menuItems/` with a 200-character invalid ID or 5,000-character `name` string.
