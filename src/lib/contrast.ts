export interface ColorPreset {
  id: string;
  label: string;
  fg: string;
  bg: string;
}

export const COLOR_PRESETS: ColorPreset[] = [
  { id: 'classic', label: 'Classic', fg: '#0A0C10', bg: '#FFFFFF' },
  { id: 'cobalt', label: 'Cobalt', fg: '#0044CC', bg: '#FFFFFF' },
  { id: 'forest', label: 'Forest', fg: '#065F46', bg: '#F8FCF9' },
  { id: 'plum', label: 'Plum', fg: '#581C87', bg: '#FFFFFF' },
  { id: 'slate', label: 'Slate', fg: '#1E293B', bg: '#F4F6FA' },
  { id: 'crimson', label: 'Burgundy', fg: '#881337', bg: '#FFFBFB' },
];

export function isValidHex(value: string): boolean {
  return /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(value.trim());
}

export function normalizeHex(value: string, fallback = '#000000'): string {
  const trimmed = value.trim();
  if (!isValidHex(trimmed)) return fallback;
  if (trimmed.length === 4) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return trimmed.toUpperCase();
}

function hexToRgb(hex: string): [number, number, number] {
  const full = normalizeHex(hex, '#000000').slice(1);
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function linearizeChannel(channel: number): number {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

export interface ContrastEvaluation {
  ratio: number;
  isInverted: boolean;
  level: 'good' | 'marginal' | 'poor';
  message: string | null;
}

export function evaluateQrContrast(fgHex: string, bgHex: string): ContrastEvaluation {
  const fgLum = getRelativeLuminance(fgHex);
  const bgLum = getRelativeLuminance(bgHex);
  const lighter = Math.max(fgLum, bgLum);
  const darker = Math.min(fgLum, bgLum);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  const isInverted = fgLum > bgLum;

  if (isInverted) {
    return {
      ratio,
      isInverted: true,
      level: 'poor',
      message:
        'Inverted colors detected (light dots on a dark background). Many QR scanners struggle with inverted codes—swap foreground and background for reliable scans.',
    };
  }

  if (ratio < 3.0) {
    return {
      ratio,
      isInverted: false,
      level: 'poor',
      message: `Very low contrast (${ratio.toFixed(1)}:1). Darken the foreground or lighten the background so smartphone cameras can detect the pattern.`,
    };
  }

  if (ratio < 4.5) {
    return {
      ratio,
      isInverted: false,
      level: 'marginal',
      message: `Moderate contrast (${ratio.toFixed(1)}:1). May scan in bright light, though a contrast ratio of 4.5:1 or higher is strongly recommended for print.`,
    };
  }

  return {
    ratio,
    isInverted: false,
    level: 'good',
    message: null,
  };
}
