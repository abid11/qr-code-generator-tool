import QRCode from 'qrcode';

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export interface QrRenderOptions {
  payload: string;
  size: number;
  margin: number;
  fgColor: string;
  bgColor: string;
  errorCorrectionLevel: ErrorCorrectionLevel;
  logoDataUrl?: string | null;
  logoScale?: number; // fraction of total QR code side (e.g., 0.16 - 0.28)
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function createMatrix(payload: string, errorCorrectionLevel: ErrorCorrectionLevel) {
  return QRCode.create(payload, { errorCorrectionLevel });
}

/**
 * Generates a pure, self-contained SVG string with exact quiet-zone margin,
 * merged crisp vector path for modules, and optional centered logo plate.
 */
export function buildQrSvgString(options: QrRenderOptions): string {
  const {
    payload,
    size,
    margin,
    fgColor,
    bgColor,
    errorCorrectionLevel,
    logoDataUrl,
    logoScale = 0.22,
  } = options;

  const qr = createMatrix(payload, errorCorrectionLevel);
  const count = qr.modules.size;
  const data = qr.modules.data;
  const safeMargin = Math.max(0, Math.min(10, Math.round(margin)));
  const totalModules = count + safeMargin * 2;

  const pathParts: string[] = [];
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (data[row * count + col]) {
        const x = col + safeMargin;
        const y = row + safeMargin;
        pathParts.push(`M${x},${y}h1v1h-1z`);
      }
    }
  }

  let logoLayer = '';
  if (logoDataUrl) {
    const clampedScale = Math.max(0.12, Math.min(0.3, logoScale));
    const logoBoxModules = count * clampedScale;
    const padModules = Math.max(0.65, logoBoxModules * 0.14);
    const plateSize = logoBoxModules + padModules * 2;
    const plateX = (totalModules - plateSize) / 2;
    const plateY = (totalModules - plateSize) / 2;
    const plateRadius = plateSize * 0.18;

    const imgX = (totalModules - logoBoxModules) / 2;
    const imgY = (totalModules - logoBoxModules) / 2;
    const imgRadius = logoBoxModules * 0.14;

    logoLayer = [
      `<defs><clipPath id="qr-logo-clip"><rect x="${imgX.toFixed(3)}" y="${imgY.toFixed(3)}" width="${logoBoxModules.toFixed(3)}" height="${logoBoxModules.toFixed(3)}" rx="${imgRadius.toFixed(3)}" ry="${imgRadius.toFixed(3)}"/></clipPath></defs>`,
      `<rect x="${plateX.toFixed(3)}" y="${plateY.toFixed(3)}" width="${plateSize.toFixed(3)}" height="${plateSize.toFixed(3)}" rx="${plateRadius.toFixed(3)}" ry="${plateRadius.toFixed(3)}" fill="${escapeXmlAttr(bgColor)}"/>`,
      `<image href="${escapeXmlAttr(logoDataUrl)}" x="${imgX.toFixed(3)}" y="${imgY.toFixed(3)}" width="${logoBoxModules.toFixed(3)}" height="${logoBoxModules.toFixed(3)}" preserveAspectRatio="xMidYMid meet" clip-path="url(#qr-logo-clip)"/>`,
    ].join('');
  }

  const outSize = Math.max(256, Math.min(2048, Math.round(size)));

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${outSize}" height="${outSize}" viewBox="0 0 ${totalModules} ${totalModules}" shape-rendering="crispEdges">`,
    `<rect width="100%" height="100%" fill="${escapeXmlAttr(bgColor)}"/>`,
    `<path d="${pathParts.join('')}" fill="${escapeXmlAttr(fgColor)}"/>`,
    logoLayer,
    `</svg>`,
  ].join('');
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load logo image for PNG export.'));
    img.src = src;
  });
}

/**
 * Renders a crisp high-resolution PNG Blob (256px–2048px) with exact margin,
 * custom foreground/background colors, and centered logo composited on canvas.
 */
export async function buildQrPngBlob(options: QrRenderOptions): Promise<Blob> {
  const {
    payload,
    size,
    margin,
    fgColor,
    bgColor,
    errorCorrectionLevel,
    logoDataUrl,
    logoScale = 0.22,
  } = options;

  const outSize = Math.max(256, Math.min(2048, Math.round(size)));
  const qr = createMatrix(payload, errorCorrectionLevel);
  const count = qr.modules.size;
  const data = qr.modules.data;
  const safeMargin = Math.max(0, Math.min(10, Math.round(margin)));
  const totalModules = count + safeMargin * 2;
  const modulePx = outSize / totalModules;

  const canvas = document.createElement('canvas');
  canvas.width = outSize;
  canvas.height = outSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is not available in this browser.');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, outSize, outSize);

  ctx.fillStyle = fgColor;
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (data[row * count + col]) {
        const x0 = Math.floor((col + safeMargin) * modulePx);
        const y0 = Math.floor((row + safeMargin) * modulePx);
        const x1 = Math.ceil((col + safeMargin + 1) * modulePx);
        const y1 = Math.ceil((row + safeMargin + 1) * modulePx);
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
    }
  }

  if (logoDataUrl) {
    const img = await loadImage(logoDataUrl);
    const clampedScale = Math.max(0.12, Math.min(0.3, logoScale));
    const qrAreaPx = count * modulePx;
    const logoBoxPx = qrAreaPx * clampedScale;
    const padPx = Math.max(6, logoBoxPx * 0.14);
    const platePx = logoBoxPx + padPx * 2;
    const plateX = (outSize - platePx) / 2;
    const plateY = (outSize - platePx) / 2;

    ctx.save();
    drawRoundedRect(ctx, plateX, plateY, platePx, platePx, platePx * 0.18);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.restore();

    const boxX = (outSize - logoBoxPx) / 2;
    const boxY = (outSize - logoBoxPx) / 2;

    // Fit preserving aspect ratio inside square logo box
    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    let drawW = logoBoxPx;
    let drawH = logoBoxPx;
    if (aspect > 1) {
      drawH = logoBoxPx / aspect;
    } else {
      drawW = logoBoxPx * aspect;
    }
    const drawX = boxX + (logoBoxPx - drawW) / 2;
    const drawY = boxY + (logoBoxPx - drawH) / 2;

    ctx.save();
    drawRoundedRect(ctx, boxX, boxY, logoBoxPx, logoBoxPx, logoBoxPx * 0.14);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG image.'));
      },
      'image/png',
      1.0,
    );
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
