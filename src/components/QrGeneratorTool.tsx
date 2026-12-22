import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  Download,
  ImagePlus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { type ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  COLOR_PRESETS,
  evaluateQrContrast,
  isValidHex,
  normalizeHex,
} from '../lib/contrast';
import {
  INITIAL_QR_FORM,
  QR_TYPE_META,
  type QrFormState,
  type QrType,
  type WifiEncryption,
  buildQrPayload,
} from '../lib/qrPayload';
import {
  type ErrorCorrectionLevel,
  buildQrPngBlob,
  buildQrSvgString,
  downloadBlob,
} from '../lib/qrRenderer';

interface QrGeneratorToolProps {
  onShowToast: (message: string) => void;
}

const EC_LEVELS: Array<{ id: ErrorCorrectionLevel; label: string; hint: string }> = [
  { id: 'L', label: 'L', hint: '7%' },
  { id: 'M', label: 'M', hint: '15%' },
  { id: 'Q', label: 'Q', hint: '25%' },
  { id: 'H', label: 'H', hint: '30%' },
];

export function QrGeneratorTool({ onShowToast }: QrGeneratorToolProps) {
  const [qrType, setQrType] = useState<QrType>('url');
  const [form, setForm] = useState<QrFormState>(INITIAL_QR_FORM);

  const [fgColor, setFgColor] = useState('#0A0C10');
  const [fgHexInput, setFgHexInput] = useState('#0A0C10');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [bgHexInput, setBgHexInput] = useState('#FFFFFF');

  const [size, setSize] = useState(1024);
  const [margin, setMargin] = useState(4);
  const [ecLevel, setEcLevel] = useState<ErrorCorrectionLevel>('M');

  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string>('');
  const [logoScale, setLogoScale] = useState(0.22);
  const [logoError, setLogoError] = useState<string | null>(null);

  const [showPayload, setShowPayload] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);

  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const updateField = <K extends keyof QrFormState>(key: K, value: QrFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const payloadResult = useMemo(() => buildQrPayload(qrType, form), [qrType, form]);
  const contrast = useMemo(() => evaluateQrContrast(fgColor, bgColor), [fgColor, bgColor]);

  const svgOutput = useMemo(() => {
    if (!payloadResult.isValid || !payloadResult.payload) return { svg: '', error: null as string | null };
    try {
      const svg = buildQrSvgString({
        payload: payloadResult.payload,
        size,
        margin,
        fgColor,
        bgColor,
        errorCorrectionLevel: ecLevel,
        logoDataUrl,
        logoScale,
      });
      return { svg, error: null };
    } catch {
      return {
        svg: '',
        error: 'Data is too long for the selected error correction level. Shorten the input or lower error correction.',
      };
    }
  }, [payloadResult, size, margin, fgColor, bgColor, ecLevel, logoDataUrl, logoScale]);

  const previewDataUrl = useMemo(() => {
    if (!svgOutput.svg) return '';
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgOutput.svg)}`;
  }, [svgOutput.svg]);

  const applyFgHex = (raw: string) => {
    setFgHexInput(raw);
    if (isValidHex(raw)) {
      setFgColor(normalizeHex(raw, fgColor));
    }
  };

  const applyBgHex = (raw: string) => {
    setBgHexInput(raw);
    if (isValidHex(raw)) {
      setBgColor(normalizeHex(raw, bgColor));
    }
  };

  const handleSwapColors = () => {
    setFgColor(bgColor);
    setFgHexInput(bgColor);
    setBgColor(fgColor);
    setBgHexInput(fgColor);
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setLogoError('Please choose a PNG, JPG, SVG, or WebP image.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setLogoError('Please choose an image smaller than 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoDataUrl(reader.result);
        setLogoName(file.name);
        if (ecLevel === 'L' || ecLevel === 'M') {
          setEcLevel('H');
          onShowToast('Logo added — switched error correction to H (30%) for safer scanning.');
        } else {
          onShowToast('Logo centered on QR code.');
        }
      }
    };
    reader.onerror = () => {
      setLogoError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogoDataUrl(null);
    setLogoName('');
    setLogoError(null);
  };

  const handleDownloadSvg = () => {
    if (!svgOutput.svg) return;
    const blob = new Blob([svgOutput.svg], { type: 'image/svg+xml;charset=utf-8' });
    downloadBlob(blob, `qr-${qrType}-${size}px.svg`);
    onShowToast('Downloaded vector SVG.');
  };

  const handleDownloadPng = async () => {
    if (!payloadResult.isValid || !payloadResult.payload || svgOutput.error) return;
    setExportingPng(true);
    try {
      const blob = await buildQrPngBlob({
        payload: payloadResult.payload,
        size,
        margin,
        fgColor,
        bgColor,
        errorCorrectionLevel: ecLevel,
        logoDataUrl,
        logoScale,
      });
      downloadBlob(blob, `qr-${qrType}-${size}px.png`);
      onShowToast(`Downloaded ${size}×${size} PNG.`);
    } catch {
      onShowToast('Could not export PNG. Try removing or replacing the logo image.');
    } finally {
      setExportingPng(false);
    }
  };

  const handleCopyPayload = async () => {
    if (!payloadResult.payload) return;
    try {
      await navigator.clipboard.writeText(payloadResult.payload);
      setCopiedPayload(true);
      onShowToast('Copied raw QR payload.');
      window.setTimeout(() => setCopiedPayload(false), 1800);
    } catch {
      onShowToast('Clipboard access unavailable.');
    }
  };

  const handleReset = () => {
    setForm(INITIAL_QR_FORM);
    setFgColor('#0A0C10');
    setFgHexInput('#0A0C10');
    setBgColor('#FFFFFF');
    setBgHexInput('#FFFFFF');
    setSize(1024);
    setMargin(4);
    setEcLevel('M');
    handleRemoveLogo();
    onShowToast('Reset generator settings.');
  };

  const inputClass =
    'mt-1.5 h-11 w-full rounded-xl border border-slate-900/12 bg-[#FAFAFC] px-3.5 text-sm text-[#0A0C10] placeholder:text-slate-400 transition-colors focus:border-[#0055FF]/60 focus:bg-white focus:outline-none';
  const labelClass = 'block text-xs font-medium text-[#525866]';

  const canDownload = payloadResult.isValid && Boolean(svgOutput.svg) && !svgOutput.error;

  return (
    <section
      id="generator"
      aria-label="QR Code Generator workspace"
      className="scroll-mt-24 surface-hero rounded-[28px] overflow-hidden"
    >
      {/* Type Selector Strip */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-900/[0.06] px-4 py-3.5 sm:px-7">
        <div
          role="tablist"
          aria-label="QR code type"
          className="flex flex-wrap items-center gap-1 rounded-full bg-[#F2F3F7] p-1"
        >
          {QR_TYPE_META.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={qrType === item.id}
              onClick={() => setQrType(item.id)}
              className={`h-8 rounded-full px-3.5 text-xs font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
                qrType === item.id
                  ? 'bg-white text-[#0A0C10] shadow-[0_1px_3px_rgba(10,12,16,0.08)]'
                  : 'text-[#525866] hover:text-[#0A0C10]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#868C98] transition-colors hover:text-[#0A0C10] whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid items-stretch lg:grid-cols-12">
        {/* Left: Content + Customization */}
        <div className="divide-y divide-slate-900/[0.06] lg:col-span-7 lg:border-r lg:border-slate-900/[0.06]">
          {/* Content Inputs */}
          <div className="p-5 sm:p-8">
            <div className="mb-5 flex items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-[#0A0C10]">
                {QR_TYPE_META.find((t) => t.id === qrType)?.label} content
              </h2>
              <p className="hidden text-xs text-[#868C98] sm:block">
                {QR_TYPE_META.find((t) => t.id === qrType)?.shortDesc}
              </p>
            </div>

            {qrType === 'url' && (
              <div>
                <label htmlFor="qr-url" className={labelClass}>
                  Website URL
                </label>
                <input
                  id="qr-url"
                  type="url"
                  value={form.url}
                  onChange={(e) => updateField('url', e.target.value)}
                  placeholder="https://example.com"
                  className={inputClass}
                />
              </div>
            )}

            {qrType === 'text' && (
              <div>
                <label htmlFor="qr-text" className={labelClass}>
                  Plain text
                </label>
                <textarea
                  id="qr-text"
                  rows={4}
                  value={form.text}
                  onChange={(e) => updateField('text', e.target.value)}
                  placeholder="Enter any message, instruction, or code…"
                  className="mt-1.5 w-full rounded-xl border border-slate-900/12 bg-[#FAFAFC] p-3.5 text-sm leading-relaxed text-[#0A0C10] placeholder:text-slate-400 transition-colors focus:border-[#0055FF]/60 focus:bg-white focus:outline-none"
                />
                <p className="mt-1.5 text-right font-mono text-[11px] tabular-nums text-[#868C98]">
                  {form.text.length} chars
                </p>
              </div>
            )}

            {qrType === 'wifi' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="qr-wifi-ssid" className={labelClass}>
                    Network name (SSID)
                  </label>
                  <input
                    id="qr-wifi-ssid"
                    type="text"
                    value={form.wifiSsid}
                    onChange={(e) => updateField('wifiSsid', e.target.value)}
                    placeholder="Studio Guest Wi-Fi"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="qr-wifi-enc" className={labelClass}>
                    Security type
                  </label>
                  <select
                    id="qr-wifi-enc"
                    value={form.wifiEncryption}
                    onChange={(e) => updateField('wifiEncryption', e.target.value as WifiEncryption)}
                    className={inputClass}
                  >
                    <option value="WPA">WPA / WPA2 / WPA3</option>
                    <option value="WEP">WEP (Legacy)</option>
                    <option value="nopass">No password (Open)</option>
                  </select>
                </div>
                {form.wifiEncryption !== 'nopass' && (
                  <div className="sm:col-span-2">
                    <label htmlFor="qr-wifi-pass" className={labelClass}>
                      Password
                    </label>
                    <input
                      id="qr-wifi-pass"
                      type="text"
                      value={form.wifiPassword}
                      onChange={(e) => updateField('wifiPassword', e.target.value)}
                      placeholder="Enter Wi-Fi password"
                      autoComplete="off"
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                )}
                <label className="sm:col-span-2 inline-flex w-fit items-center gap-2.5 text-xs text-[#525866] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.wifiHidden}
                    onChange={(e) => updateField('wifiHidden', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-[#0055FF]"
                  />
                  Hidden network (SSID is not broadcast)
                </label>
              </div>
            )}

            {qrType === 'email' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="qr-email-to" className={labelClass}>
                    Recipient email
                  </label>
                  <input
                    id="qr-email-to"
                    type="email"
                    value={form.emailTo}
                    onChange={(e) => updateField('emailTo', e.target.value)}
                    placeholder="hello@example.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="qr-email-subject" className={labelClass}>
                    Subject (optional)
                  </label>
                  <input
                    id="qr-email-subject"
                    type="text"
                    value={form.emailSubject}
                    onChange={(e) => updateField('emailSubject', e.target.value)}
                    placeholder="Quick question"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="qr-email-body" className={labelClass}>
                    Message body (optional)
                  </label>
                  <textarea
                    id="qr-email-body"
                    rows={3}
                    value={form.emailBody}
                    onChange={(e) => updateField('emailBody', e.target.value)}
                    placeholder="Hi, I scanned your QR code…"
                    className="mt-1.5 w-full rounded-xl border border-slate-900/12 bg-[#FAFAFC] p-3.5 text-sm text-[#0A0C10] placeholder:text-slate-400 focus:border-[#0055FF]/60 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            {qrType === 'phone' && (
              <div>
                <label htmlFor="qr-phone" className={labelClass}>
                  Phone number
                </label>
                <input
                  id="qr-phone"
                  type="tel"
                  value={form.phoneNumber}
                  onChange={(e) => updateField('phoneNumber', e.target.value)}
                  placeholder="+1 415 555 0199"
                  className={`${inputClass} font-mono`}
                />
                <p className="mt-1.5 text-xs text-[#868C98]">
                  Include country code (e.g. +1, +44) for reliable international dialing.
                </p>
              </div>
            )}

            {qrType === 'sms' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="qr-sms-num" className={labelClass}>
                    Phone number
                  </label>
                  <input
                    id="qr-sms-num"
                    type="tel"
                    value={form.smsNumber}
                    onChange={(e) => updateField('smsNumber', e.target.value)}
                    placeholder="+1 415 555 0199"
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label htmlFor="qr-sms-msg" className={labelClass}>
                    Pre-filled message (optional)
                  </label>
                  <textarea
                    id="qr-sms-msg"
                    rows={3}
                    value={form.smsMessage}
                    onChange={(e) => updateField('smsMessage', e.target.value)}
                    placeholder="Hello! I'd like more details."
                    className="mt-1.5 w-full rounded-xl border border-slate-900/12 bg-[#FAFAFC] p-3.5 text-sm text-[#0A0C10] placeholder:text-slate-400 focus:border-[#0055FF]/60 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            {qrType === 'vcard' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vc-first" className={labelClass}>
                    First name
                  </label>
                  <input
                    id="vc-first"
                    type="text"
                    value={form.vcardFirstName}
                    onChange={(e) => updateField('vcardFirstName', e.target.value)}
                    placeholder="Jordan"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="vc-last" className={labelClass}>
                    Last name
                  </label>
                  <input
                    id="vc-last"
                    type="text"
                    value={form.vcardLastName}
                    onChange={(e) => updateField('vcardLastName', e.target.value)}
                    placeholder="Lee"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="vc-org" className={labelClass}>
                    Company / Organization
                  </label>
                  <input
                    id="vc-org"
                    type="text"
                    value={form.vcardOrg}
                    onChange={(e) => updateField('vcardOrg', e.target.value)}
                    placeholder="Northstar Studio"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="vc-title" className={labelClass}>
                    Job title
                  </label>
                  <input
                    id="vc-title"
                    type="text"
                    value={form.vcardTitle}
                    onChange={(e) => updateField('vcardTitle', e.target.value)}
                    placeholder="Product Designer"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="vc-phone" className={labelClass}>
                    Phone
                  </label>
                  <input
                    id="vc-phone"
                    type="tel"
                    value={form.vcardPhone}
                    onChange={(e) => updateField('vcardPhone', e.target.value)}
                    placeholder="+1 415 555 0142"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="vc-email" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="vc-email"
                    type="email"
                    value={form.vcardEmail}
                    onChange={(e) => updateField('vcardEmail', e.target.value)}
                    placeholder="jordan@example.com"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="vc-web" className={labelClass}>
                    Website
                  </label>
                  <input
                    id="vc-web"
                    type="url"
                    value={form.vcardWebsite}
                    onChange={(e) => updateField('vcardWebsite', e.target.value)}
                    placeholder="https://example.com"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="vc-addr" className={labelClass}>
                    Address (optional)
                  </label>
                  <input
                    id="vc-addr"
                    type="text"
                    value={form.vcardAddress}
                    onChange={(e) => updateField('vcardAddress', e.target.value)}
                    placeholder="100 Market St, San Francisco, CA"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="vc-note" className={labelClass}>
                    Note (optional)
                  </label>
                  <input
                    id="vc-note"
                    type="text"
                    value={form.vcardNote}
                    onChange={(e) => updateField('vcardNote', e.target.value)}
                    placeholder="Met at Spring Design Week"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {/* Inline Validation / Warning */}
            {payloadResult.error && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
              >
                {payloadResult.error}
              </p>
            )}
            {payloadResult.isValid && payloadResult.warning && (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                <span>{payloadResult.warning}</span>
              </p>
            )}
          </div>

          {/* Colors & Presets */}
          <div className="p-5 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-semibold text-[#0A0C10]">Colors</h2>
              <button
                type="button"
                onClick={handleSwapColors}
                className="text-xs font-medium text-[#0055FF] hover:underline cursor-pointer"
              >
                Swap colors
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fg-hex" className={labelClass}>
                  Foreground (dots)
                </label>
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-slate-900/12 bg-[#FAFAFC] px-2.5 py-1.5 focus-within:border-[#0055FF]/60 focus-within:bg-white">
                  <input
                    type="color"
                    aria-label="Foreground color picker"
                    value={fgColor}
                    onChange={(e) => {
                      setFgColor(e.target.value.toUpperCase());
                      setFgHexInput(e.target.value.toUpperCase());
                    }}
                    className="h-8 w-8 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                  />
                  <input
                    id="fg-hex"
                    type="text"
                    value={fgHexInput}
                    onChange={(e) => applyFgHex(e.target.value)}
                    onBlur={() => setFgHexInput(fgColor)}
                    maxLength={7}
                    className="w-full bg-transparent font-mono text-sm uppercase text-[#0A0C10] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bg-hex" className={labelClass}>
                  Background
                </label>
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-slate-900/12 bg-[#FAFAFC] px-2.5 py-1.5 focus-within:border-[#0055FF]/60 focus-within:bg-white">
                  <input
                    type="color"
                    aria-label="Background color picker"
                    value={bgColor}
                    onChange={(e) => {
                      setBgColor(e.target.value.toUpperCase());
                      setBgHexInput(e.target.value.toUpperCase());
                    }}
                    className="h-8 w-8 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                  />
                  <input
                    id="bg-hex"
                    type="text"
                    value={bgHexInput}
                    onChange={(e) => applyBgHex(e.target.value)}
                    onBlur={() => setBgHexInput(bgColor)}
                    maxLength={7}
                    className="w-full bg-transparent font-mono text-sm uppercase text-[#0A0C10] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_PRESETS.map((preset) => {
                const active =
                  fgColor.toUpperCase() === preset.fg.toUpperCase() &&
                  bgColor.toUpperCase() === preset.bg.toUpperCase();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setFgColor(preset.fg);
                      setFgHexInput(preset.fg);
                      setBgColor(preset.bg);
                      setBgHexInput(preset.bg);
                    }}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'border-[#0A0C10] bg-[#0A0C10] text-white'
                        : 'border-slate-900/10 bg-white text-[#525866] hover:border-slate-900/25 hover:text-[#0A0C10]'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-slate-900/15 shrink-0"
                      style={{ backgroundColor: preset.fg }}
                      aria-hidden="true"
                    />
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Contrast readout / warning */}
            <div className="flex items-start justify-between gap-3 text-xs">
              <span className="text-[#868C98] tabular-nums">
                Contrast ratio:{' '}
                <strong
                  className={
                    contrast.level === 'good'
                      ? 'text-emerald-700'
                      : contrast.level === 'marginal'
                        ? 'text-amber-700'
                        : 'text-red-700'
                  }
                >
                  {contrast.ratio.toFixed(1)}:1
                </strong>{' '}
                {contrast.level === 'good' && '· Great scannability'}
              </span>
            </div>

            {contrast.message && (
              <p
                role="alert"
                className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                  contrast.level === 'poor'
                    ? 'border-red-200 bg-red-50 text-red-800'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{contrast.message}</span>
              </p>
            )}
          </div>

          {/* Size, Margin, Error Correction */}
          <div className="p-5 sm:p-8 space-y-6">
            <h2 className="font-display text-sm font-semibold text-[#0A0C10]">
              Resolution &amp; reliability
            </h2>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="qr-size" className="font-medium text-[#525866]">
                    Export size
                  </label>
                  <span className="font-mono tabular-nums text-[#0A0C10]">{size} × {size} px</span>
                </div>
                <input
                  id="qr-size"
                  type="range"
                  min={256}
                  max={2048}
                  step={64}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="qr-slider mt-3 w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-[#868C98]">
                  <span>256 px</span>
                  <span>2048 px</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="qr-margin" className="font-medium text-[#525866]">
                    Quiet zone margin
                  </label>
                  <span className="font-mono tabular-nums text-[#0A0C10]">{margin} modules</span>
                </div>
                <input
                  id="qr-margin"
                  type="range"
                  min={0}
                  max={8}
                  step={1}
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="qr-slider mt-3 w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-[#868C98]">
                  <span>0</span>
                  <span>8</span>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-[#525866]">Error correction</span>
                <span className="text-[11px] text-[#868C98]">
                  Use H when adding a centered logo
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {EC_LEVELS.map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setEcLevel(lvl.id)}
                    className={`flex flex-col items-center justify-center rounded-xl border py-2.5 text-xs transition-all cursor-pointer ${
                      ecLevel === lvl.id
                        ? 'border-[#0A0C10] bg-[#0A0C10] text-white'
                        : 'border-slate-900/10 bg-[#FAFAFC] text-[#525866] hover:border-slate-900/25 hover:text-[#0A0C10]'
                    }`}
                  >
                    <span className="font-display font-bold">{lvl.label}</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        ecLevel === lvl.id ? 'text-slate-300' : 'text-[#868C98]'
                      }`}
                    >
                      {lvl.hint}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Logo Upload */}
          <div className="p-5 sm:p-8 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-sm font-semibold text-[#0A0C10]">
                Centered logo (optional)
              </h2>
              <span className="text-[11px] text-[#868C98]">Composited in PNG &amp; SVG</span>
            </div>

            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleLogoUpload}
              className="hidden"
            />

            {!logoDataUrl ? (
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-900/15 bg-[#FAFAFC] px-4 py-5 text-sm font-medium text-[#525866] transition-colors hover:border-[#0055FF]/50 hover:bg-[#F5F8FF]/60 hover:text-[#0A0C10] cursor-pointer"
              >
                <ImagePlus className="h-4 w-4 text-[#0055FF]" />
                Upload logo image (PNG, JPG, SVG, WebP)
              </button>
            ) : (
              <div className="space-y-4 rounded-2xl border border-slate-900/[0.07] bg-[#FAFAFC] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={logoDataUrl}
                      alt="Uploaded center logo preview"
                      className="h-11 w-11 shrink-0 rounded-xl border border-slate-900/10 bg-white object-contain p-1"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#0A0C10]">{logoName}</p>
                      <p className="text-[11px] text-[#868C98]">Local data URL · never uploaded</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-slate-900/10 bg-white px-3 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="logo-scale" className="font-medium text-[#525866]">
                      Logo size
                    </label>
                    <span className="font-mono tabular-nums text-[#0A0C10]">
                      {Math.round(logoScale * 100)}%
                    </span>
                  </div>
                  <input
                    id="logo-scale"
                    type="range"
                    min={0.14}
                    max={0.28}
                    step={0.01}
                    value={logoScale}
                    onChange={(e) => setLogoScale(Number(e.target.value))}
                    className="qr-slider mt-2.5 w-full"
                  />
                </div>

                {(ecLevel === 'L' || ecLevel === 'M') && (
                  <p className="text-xs text-amber-800">
                    Tip: Switch error correction to <strong>Q</strong> or <strong>H</strong> so
                    cameras decode reliably around the logo.
                  </p>
                )}
              </div>
            )}

            {logoError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {logoError}
              </p>
            )}
          </div>
        </div>

        {/* Right: Live Preview & Downloads */}
        <div className="flex flex-col justify-between bg-[#F7F8FB] p-5 sm:p-8 lg:col-span-5">
          <div className="lg:sticky lg:top-24 space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#525866]">Live preview</p>
              <p className="font-mono text-[11px] tabular-nums text-[#868C98]">
                {size} px · EC {ecLevel}
              </p>
            </div>

            {/* Crisp Preview Frame */}
            <div className="mx-auto flex aspect-square w-full max-w-[320px] items-center justify-center rounded-[24px] border border-slate-900/[0.08] bg-white p-5 shadow-[0_14px_38px_-14px_rgba(10,12,16,0.12)]">
              {canDownload && previewDataUrl ? (
                <img
                  src={previewDataUrl}
                  alt={`Live preview of generated ${qrType.toUpperCase()} QR code`}
                  className="h-full w-full rounded-lg object-contain"
                />
              ) : (
                <div className="px-4 text-center">
                  <p className="font-display text-sm font-semibold text-[#0A0C10]">
                    {svgOutput.error ? 'Cannot encode payload' : 'Enter details to preview'}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#868C98]">
                    {svgOutput.error ||
                      payloadResult.error ||
                      'Your scannable QR code updates instantly as you type.'}
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={!canDownload || exportingPng}
                onClick={handleDownloadPng}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0055FF] px-6 text-sm font-medium text-white shadow-[0_10px_24px_-10px_rgba(0,85,255,0.5)] transition-all duration-150 hover:bg-[#0044CC] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                {exportingPng ? 'Rendering PNG…' : `Download PNG (${size}px)`}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!canDownload}
                  onClick={handleDownloadSvg}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-slate-900/12 bg-white px-4 text-xs font-medium text-[#0A0C10] transition-colors hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5 text-[#525866]" />
                  Download SVG
                </button>

                <button
                  type="button"
                  disabled={!payloadResult.payload}
                  onClick={handleCopyPayload}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-slate-900/12 bg-white px-4 text-xs font-medium text-[#0A0C10] transition-colors hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap"
                >
                  {copiedPayload ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#525866]" />
                      Copy payload
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Collapsible Raw Payload */}
            {payloadResult.payload && (
              <div className="border-t border-slate-900/[0.06] pt-4">
                <button
                  type="button"
                  aria-expanded={showPayload}
                  onClick={() => setShowPayload((prev) => !prev)}
                  className="flex w-full items-center justify-between text-xs font-medium text-[#525866] hover:text-[#0A0C10] cursor-pointer"
                >
                  <span>Inspect encoded payload ({payloadResult.payload.length} chars)</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      showPayload ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {showPayload && (
                  <pre className="mt-2.5 max-h-40 overflow-auto rounded-xl border border-slate-900/[0.06] bg-white p-3 font-mono text-[11px] leading-relaxed text-[#3E4452] whitespace-pre-wrap break-all animate-panel-in">
                    {payloadResult.payload}
                  </pre>
                )}
              </div>
            )}

            <p className="text-center text-[11px] leading-relaxed text-[#868C98]">
              100% static &amp; client-side · No expiration · Test with a phone camera before printing
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
