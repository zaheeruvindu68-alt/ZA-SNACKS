// Validation boundaries synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  menuItem: {
    nameMin: 2,
    nameMax: 80,
    descriptionMax: 300,
    priceMin: 0.001,
    priceMax: 1000,
    unitMin: 1,
    unitMax: 40,
    imageUrlMin: 1,
    imageUrlMax: 2048,
    categoryMin: 2,
    categoryMax: 40,
    sortOrderMin: 0,
    sortOrderMax: 10000,
  },
  contactSettings: {
    businessNameMin: 2,
    businessNameMax: 80,
    taglineMin: 2,
    taglineMax: 160,
    phoneMin: 6,
    phoneMax: 30,
    phonePattern: /^[0-9+\-()\s]+$/,
    emailMin: 5,
    emailMax: 160,
    emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    addressMin: 3,
    addressMax: 200,
    openingHoursMin: 3,
    openingHoursMax: 120,
  },
  contactMessage: {
    nameMin: 2,
    nameMax: 80,
    emailMin: 5,
    emailMax: 160,
    phoneMax: 30,
    messageMin: 5,
    messageMax: 1500,
  },
  userProfile: {
    displayNameMin: 1,
    displayNameMax: 80,
  },
} as const;

export function formatBhd(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  return `${safe.toFixed(3)} BHD`;
}

export function formatFilsLabel(amount: number): string {
  const fils = Math.round((Number.isFinite(amount) ? Math.max(0, amount) : 0) * 1000);
  if (fils < 1000) {
    return `${fils} Fils`;
  }
  return formatBhd(amount);
}

export function sanitizeSlugId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `item-${Date.now()}`;
}

export function normalizeWhatsappDigits(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  if (digits.startsWith('00')) {
    return digits.slice(2);
  }
  return digits;
}

export function buildWhatsAppOrderUrl(
  whatsappNumber: string,
  items: { name: string; quantity: number; priceBhd: number; unit: string }[],
  customerNotes?: string,
  customerArea?: string
): string {
  const cleanDigits = normalizeWhatsappDigits(whatsappNumber);
  const lines: string[] = [
    'Hello ZA SNACKS! I would like to place an order:',
    '',
  ];

  let total = 0;
  for (const entry of items) {
    const lineTotal = entry.priceBhd * entry.quantity;
    total += lineTotal;
    lines.push(
      `• ${entry.name} — ${entry.quantity} × (${entry.unit}) @ ${formatBhd(entry.priceBhd)} = ${formatBhd(lineTotal)}`
    );
  }

  lines.push('');
  lines.push(`Estimated Total: ${formatBhd(total)}`);

  if (customerArea && customerArea.trim()) {
    lines.push(`Delivery / Pickup Area (Bahrain): ${customerArea.trim()}`);
  }
  if (customerNotes && customerNotes.trim()) {
    lines.push(`Notes: ${customerNotes.trim()}`);
  }

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${cleanDigits}?text=${encoded}`;
}
