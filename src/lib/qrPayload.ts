export type QrType = 'url' | 'text' | 'wifi' | 'email' | 'phone' | 'sms' | 'vcard';

export type WifiEncryption = 'WPA' | 'WEP' | 'nopass';

export interface QrFormState {
  url: string;
  text: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: WifiEncryption;
  wifiHidden: boolean;
  emailTo: string;
  emailSubject: string;
  emailBody: string;
  phoneNumber: string;
  smsNumber: string;
  smsMessage: string;
  vcardFirstName: string;
  vcardLastName: string;
  vcardOrg: string;
  vcardTitle: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardWebsite: string;
  vcardAddress: string;
  vcardNote: string;
}

export const INITIAL_QR_FORM: QrFormState = {
  url: 'https://qr-code-generator-tool.vercel.app/',
  text: '',
  wifiSsid: '',
  wifiPassword: '',
  wifiEncryption: 'WPA',
  wifiHidden: false,
  emailTo: '',
  emailSubject: '',
  emailBody: '',
  phoneNumber: '',
  smsNumber: '',
  smsMessage: '',
  vcardFirstName: '',
  vcardLastName: '',
  vcardOrg: '',
  vcardTitle: '',
  vcardPhone: '',
  vcardEmail: '',
  vcardWebsite: '',
  vcardAddress: '',
  vcardNote: '',
};

export interface PayloadResult {
  payload: string;
  isValid: boolean;
  error?: string;
  warning?: string;
}

/**
 * Escapes special characters per the ZXing/de-facto Wi-Fi QR specification:
 * backslash, semicolon, comma, colon, and double quote.
 */
export function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

/**
 * Escapes special characters for vCard 3.0 values:
 * backslash, semicolon, comma, and newlines.
 */
export function escapeVcardValue(value: string): string {
  return value
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function normalizeUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function sanitizePhone(raw: string): string {
  return raw.trim().replace(/[^\d+]/g, '');
}

export function buildQrPayload(type: QrType, form: QrFormState): PayloadResult {
  switch (type) {
    case 'url': {
      const raw = form.url.trim();
      if (!raw) {
        return { payload: '', isValid: false, error: 'Enter a website URL to generate your QR code.' };
      }
      const normalized = normalizeUrlInput(raw);
      try {
        const parsed = new URL(normalized);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          return {
            payload: '',
            isValid: false,
            error: 'URL must start with https:// or http://.',
          };
        }
        if (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost') {
          return {
            payload: '',
            isValid: false,
            error: 'Enter a valid domain name (e.g. https://example.com).',
          };
        }
        return {
          payload: normalized,
          isValid: true,
          warning:
            normalized.length > 220
              ? 'Very long URLs produce dense QR patterns. Consider shortening query parameters for easier print scanning.'
              : undefined,
        };
      } catch {
        return {
          payload: '',
          isValid: false,
          error: 'Enter a valid URL such as https://example.com.',
        };
      }
    }

    case 'text': {
      const value = form.text;
      if (!value.trim()) {
        return { payload: '', isValid: false, error: 'Enter some text to encode.' };
      }
      return {
        payload: value,
        isValid: true,
        warning:
          value.length > 500
            ? 'Long text makes the QR matrix dense. Test scanning at your intended display or print size.'
            : value.length > 2000
              ? 'Text exceeds recommended QR capacity and may be hard for phones to read.'
              : undefined,
      };
    }

    case 'wifi': {
      const ssid = form.wifiSsid.trim();
      if (!ssid) {
        return { payload: '', isValid: false, error: 'Enter your Wi-Fi network name (SSID).' };
      }
      if (form.wifiEncryption !== 'nopass' && !form.wifiPassword) {
        return {
          payload: '',
          isValid: false,
          error: 'Enter the Wi-Fi password, or choose "No password (Open)" if the network is open.',
        };
      }
      const parts = [
        `T:${form.wifiEncryption}`,
        `S:${escapeWifiValue(ssid)}`,
      ];
      if (form.wifiEncryption !== 'nopass') {
        parts.push(`P:${escapeWifiValue(form.wifiPassword)}`);
      }
      if (form.wifiHidden) {
        parts.push('H:true');
      }
      return {
        payload: `WIFI:${parts.join(';')};;`,
        isValid: true,
        warning:
          form.wifiEncryption === 'WEP'
            ? 'WEP is legacy encryption. Most modern routers use WPA/WPA2/WPA3.'
            : undefined,
      };
    }

    case 'email': {
      const to = form.emailTo.trim();
      if (!to) {
        return { payload: '', isValid: false, error: 'Enter a recipient email address.' };
      }
      if (!isValidEmail(to)) {
        return { payload: '', isValid: false, error: 'Enter a valid email address (e.g. name@example.com).' };
      }
      const params: string[] = [];
      if (form.emailSubject.trim()) {
        params.push(`subject=${encodeURIComponent(form.emailSubject.trim())}`);
      }
      if (form.emailBody.trim()) {
        params.push(`body=${encodeURIComponent(form.emailBody.trim())}`);
      }
      const query = params.length > 0 ? `?${params.join('&')}` : '';
      return { payload: `mailto:${to}${query}`, isValid: true };
    }

    case 'phone': {
      const cleaned = sanitizePhone(form.phoneNumber);
      const digitsOnly = cleaned.replace(/\D/g, '');
      if (!digitsOnly) {
        return { payload: '', isValid: false, error: 'Enter a phone number.' };
      }
      if (digitsOnly.length < 3 || digitsOnly.length > 15) {
        return {
          payload: '',
          isValid: false,
          error: 'Enter a valid phone number (3 to 15 digits, optional leading +).',
        };
      }
      return { payload: `tel:${cleaned}`, isValid: true };
    }

    case 'sms': {
      const cleaned = sanitizePhone(form.smsNumber);
      const digitsOnly = cleaned.replace(/\D/g, '');
      if (!digitsOnly) {
        return { payload: '', isValid: false, error: 'Enter a destination phone number.' };
      }
      if (digitsOnly.length < 3 || digitsOnly.length > 15) {
        return {
          payload: '',
          isValid: false,
          error: 'Enter a valid phone number (3 to 15 digits, optional leading +).',
        };
      }
      const message = form.smsMessage.trim();
      return {
        payload: message ? `SMSTO:${cleaned}:${message}` : `SMSTO:${cleaned}`,
        isValid: true,
      };
    }

    case 'vcard': {
      const first = form.vcardFirstName.trim();
      const last = form.vcardLastName.trim();
      const org = form.vcardOrg.trim();
      const title = form.vcardTitle.trim();
      const phone = form.vcardPhone.trim();
      const email = form.vcardEmail.trim();
      const website = form.vcardWebsite.trim();
      const address = form.vcardAddress.trim();
      const note = form.vcardNote.trim();

      if (!first && !last && !org) {
        return {
          payload: '',
          isValid: false,
          error: 'Enter at least a first name, last name, or organization.',
        };
      }

      if (email && !isValidEmail(email)) {
        return {
          payload: '',
          isValid: false,
          error: 'Enter a valid contact email address.',
        };
      }

      let normalizedWebsite = '';
      if (website) {
        normalizedWebsite = normalizeUrlInput(website);
        try {
          const parsed = new URL(normalizedWebsite);
          if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return { payload: '', isValid: false, error: 'Website URL must use http:// or https://.' };
          }
        } catch {
          return { payload: '', isValid: false, error: 'Enter a valid website URL for the contact.' };
        }
      }

      const fullName = [first, last].filter(Boolean).join(' ') || org;
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${escapeVcardValue(last)};${escapeVcardValue(first)};;;`,
        `FN:${escapeVcardValue(fullName)}`,
      ];

      if (org) lines.push(`ORG:${escapeVcardValue(org)}`);
      if (title) lines.push(`TITLE:${escapeVcardValue(title)}`);
      if (phone) lines.push(`TEL;TYPE=CELL:${sanitizePhone(phone) || phone}`);
      if (email) lines.push(`EMAIL;TYPE=INTERNET:${email}`);
      if (normalizedWebsite) lines.push(`URL:${normalizedWebsite}`);
      if (address) lines.push(`ADR;TYPE=WORK:;;${escapeVcardValue(address)};;;;`);
      if (note) lines.push(`NOTE:${escapeVcardValue(note)}`);
      lines.push('END:VCARD');

      const payload = lines.join('\n');
      return {
        payload,
        isValid: true,
        warning:
          payload.length > 420
            ? 'Detailed vCards create denser QR codes. Print at least 1.5 in (3.8 cm) wide for reliable scanning.'
            : undefined,
      };
    }
  }
}

export const QR_TYPE_META: Array<{ id: QrType; label: string; shortDesc: string }> = [
  { id: 'url', label: 'URL', shortDesc: 'Links to any web page with zero redirect.' },
  { id: 'text', label: 'Text', shortDesc: 'Encodes plain messages, serials, or notes.' },
  { id: 'wifi', label: 'Wi-Fi', shortDesc: 'Lets guests join WPA, WEP, or open networks.' },
  { id: 'email', label: 'Email', shortDesc: 'Pre-fills recipient, subject, and body.' },
  { id: 'phone', label: 'Phone', shortDesc: 'Starts a call with one camera tap.' },
  { id: 'sms', label: 'SMS', shortDesc: 'Drafts a text message to a number.' },
  { id: 'vcard', label: 'vCard', shortDesc: 'Shares a full contact card (vCard 3.0).' },
];
