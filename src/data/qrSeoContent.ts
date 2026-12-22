export interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    number: '01',
    title: 'Pick a QR type and enter details',
    description:
      'Choose URL, Text, Wi-Fi, Email, Phone, SMS, or vCard. Built-in validation and escaping ensure every payload follows scanning standards.',
  },
  {
    number: '02',
    title: 'Customize style, logo, and safety',
    description:
      'Adjust foreground and background colors with live WCAG contrast checks, set quiet-zone margin, choose error correction L–H, and center a logo.',
  },
  {
    number: '03',
    title: 'Download crisp PNG or vector SVG',
    description:
      'Export high-resolution PNG (256–2048 px) for digital screens or infinitely sharp SVG for print—generated locally with no expiration.',
  },
];

export interface QrTypeCard {
  title: string;
  format: string;
  description: string;
}

export const QR_TYPES_LIST: QrTypeCard[] = [
  {
    title: 'Website URL',
    format: 'https://...',
    description: 'Link directly to landing pages, menus, portfolios, or docs with zero tracking redirects.',
  },
  {
    title: 'Plain Text',
    format: 'UTF-8',
    description: 'Embed serial numbers, short notes, coupons, or instructions readable offline.',
  },
  {
    title: 'Wi-Fi Login',
    format: 'WIFI:T:WPA;...',
    description: 'Let guests join WPA, WEP, or open networks in one scan without typing passwords.',
  },
  {
    title: 'Email Message',
    format: 'mailto:',
    description: 'Open a ready-to-send email draft with recipient, subject line, and message pre-filled.',
  },
  {
    title: 'Phone Call',
    format: 'tel:+...',
    description: 'Dial support lines, storefronts, or direct mobile numbers from printed flyers.',
  },
  {
    title: 'SMS Draft',
    format: 'SMSTO:',
    description: 'Pre-populate an SMS number and optional message for quick opt-ins or inquiries.',
  },
  {
    title: 'Contact vCard',
    format: 'VCARD 3.0',
    description: 'Share full name, company, role, phone, email, website, and address in one contact card.',
  },
];

export interface FaqEntry {
  question: string;
  answer: string;
}

export const QR_FAQ_ITEMS: FaqEntry[] = [
  {
    question: 'Do QR codes created here ever expire?',
    answer:
      'No. Every code produced by QR Code Generator is a static QR code that embeds your destination URL, text, Wi-Fi credentials, or contact card directly inside the matrix. There are no redirect servers, scan caps, or subscription expirations.',
  },
  {
    question: 'Is my data or uploaded logo sent to a server?',
    answer:
      'No. QR encoding, contrast checks, logo compositing, and PNG/SVG downloads all happen strictly inside your browser tab using client-side JavaScript. Nothing is uploaded, logged, or stored on any server.',
  },
  {
    question: 'Should I download PNG or SVG?',
    answer:
      'Choose PNG (256px to 2048px) for websites, slide decks, email signatures, and quick sharing. Choose SVG for business cards, posters, menus, packaging, and any print job because vector paths stay razor-sharp at every size.',
  },
  {
    question: 'Which error correction level should I choose when adding a logo?',
    answer:
      'Use level H (30% recovery) whenever you place a centered logo over a QR code. Higher error correction adds redundant data modules so smartphone cameras still decode the QR code reliably around the logo cutout.',
  },
  {
    question: 'Why did my custom colored QR code fail to scan?',
    answer:
      'QR scanners rely on strong contrast between dark modules and a lighter background, plus a clear quiet-zone margin around the edge. Keep foreground colors much darker than the background, watch for our contrast warning indicator, and avoid inverting light modules on a dark background.',
  },
  {
    question: 'Is this QR Code Generator free for commercial use?',
    answer:
      'Yes. You can create, download, and print unlimited static QR codes for personal or commercial use with no sign-up, no watermarks, and no licensing fees.',
  },
];
