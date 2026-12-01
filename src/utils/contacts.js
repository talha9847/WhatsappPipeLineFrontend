function cleanDigits(value) {
  return String(value || "").replace(/\D/g, "");
}

function normalizeFallbackNumber(value) {
  let digits = cleanDigits(value);

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  if (digits.length === 10) {
    return `91${digits}`;
  }

  if (digits.length === 12 && digits.startsWith("91")) {
    return digits;
  }

  return null;
}

// Backend sends a normalized `contacts` array. The
// `contactNumber` fallback keeps older API responses working.
export function resolveContacts(data = {}) {
  if (Array.isArray(data.contacts) && data.contacts.length > 0) {
    return data.contacts.filter(
      (contact) => contact && (contact.call_link || contact.whatsapp_link),
    );
  }

  if (!data.contactNumber) {
    return [];
  }

  const seen = new Set();

  return String(data.contactNumber)
    .split(/[,/]+/)
    .map((value) => normalizeFallbackNumber(value))
    .filter((number) => {
      if (!number || seen.has(number)) {
        return false;
      }

      seen.add(number);

      return true;
    })
    .map((number) => ({
      number,
      international_number: `+${number}`,
      call_link: `tel:+${number}`,
      whatsapp_link: `https://wa.me/${number}`,
    }));
}

export { cleanDigits };
