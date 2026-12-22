import { useDocumentMeta } from '../lib/useDocumentMeta';

interface PrivacyPageProps {
  onOpenCookiePreferences: () => void;
  onNavigate: (path: string) => void;
}

export function PrivacyPage({ onOpenCookiePreferences, onNavigate }: PrivacyPageProps) {
  useDocumentMeta({
    title: 'Privacy Policy — QR Code Generator',
    description:
      'Privacy Policy for QR Code Generator. Learn how local-only QR code generation works, how cookie preferences are stored, and our policy on Google AdSense third-party cookies and opt-out links.',
    path: '/privacy',
  });

  return (
    <main className="mx-auto max-w-3xl px-5 pt-16 pb-24 sm:px-8 sm:pt-24 sm:pb-32">
      <header className="animate-fade-rise">
        <p className="text-xs font-medium text-[#525866]">Legal · Effective December 22, 2026</p>
        <h1 className="mt-4 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.035em] text-[#0A0C10]">
          Privacy Policy
        </h1>
        <p className="mt-4 text-[17px] leading-[1.6] text-[#525866]">
          QR Code Generator processes everything on your device. This policy explains what stays
          local, how cookies and browser storage are handled, and how to manage your privacy
          preferences.
        </p>
      </header>

      <div className="mt-12 space-y-10 border-t border-slate-900/[0.08] pt-10 text-[15.5px] leading-[1.78] text-[#3E4452] animate-fade-rise-delay-1">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0A0C10]">
            1. Local-only QR code generation
          </h2>
          <p>
            Every URL, text note, Wi-Fi password, email draft, phone number, SMS message, vCard
            contact card, and centered logo image you enter or upload is processed strictly inside
            your web browser using client-side JavaScript. Your QR payloads and uploaded images are{' '}
            <strong className="font-semibold text-[#0A0C10]">
              never uploaded, transmitted, logged, or stored on any server
            </strong>
            . Closing or refreshing the browser tab clears them from memory.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0A0C10]">
            2. Information we receive directly
          </h2>
          <p>
            We do not require accounts and do not collect passwords or payment details on this
            website. If you email us directly at{' '}
            <a
              href="mailto:m.huzaifa1abid@gmail.com"
              className="font-medium text-[#0055FF] underline underline-offset-4 break-all"
            >
              m.huzaifa1abid@gmail.com
            </a>
            , we use your email address and message only to reply to your inquiry.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0A0C10]">
            3. Cookies and local storage
          </h2>
          <p>
            We use browser <code className="font-mono text-[13px] text-[#0A0C10]">localStorage</code>{' '}
            to remember your cookie consent choice (Accept or Decline) so the consent notice does not
            appear repeatedly on every visit. You can update or reset your preference at any time
            below or in your browser settings.
          </p>
          <button
            type="button"
            onClick={onOpenCookiePreferences}
            className="mt-1 inline-flex h-10 items-center rounded-full border border-slate-900/12 bg-white px-5 text-xs font-medium text-[#0A0C10] transition-colors hover:bg-slate-50 cursor-pointer"
          >
            Update cookie preferences
          </button>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0A0C10]">
            4. Google AdSense and third-party advertising cookies
          </h2>
          <p>
            To keep QR Code Generator free to use, we may display ads served by{' '}
            <strong className="font-semibold text-[#0A0C10]">Google AdSense</strong> or other
            third-party advertising partners in the future. Where advertising is enabled:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Third-party vendors, including Google, use cookies to serve ads based on a user’s
              prior visits to this website or other websites on the internet.
            </li>
            <li>
              Google’s use of advertising cookies enables Google and its partners to serve ads to
              users based on their visit to this site and/or other sites on the internet.
            </li>
            <li>
              Advertising cookies never receive the URLs, Wi-Fi passwords, vCard contacts, or logo
              images you enter into the QR generator tool.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0A0C10]">
            5. Opting out of personalized ads
          </h2>
          <p>
            You can opt out of personalized advertising by visiting{' '}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0055FF] underline underline-offset-4"
            >
              Google Ads Settings
            </a>
            . You can also opt out of third-party vendors’ cookies for personalized advertising at{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0055FF] underline underline-offset-4"
            >
              www.aboutads.info/choices
            </a>
            , and review{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0055FF] underline underline-offset-4"
            >
              Google’s Advertising Privacy Policy
            </a>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0A0C10]">
            6. Hosting logs, rights (GDPR &amp; CCPA), and updates
          </h2>
          <p>
            Our static web host (Vercel) may record basic technical request metadata (such as IP
            address, browser type, URL path, and timestamp) to deliver pages securely. Depending on
            your location, you may request access to or deletion of any direct email correspondence
            you have sent us and withdraw non-essential cookie consent at any time. This policy is
            not directed to children under 13 and may be updated as features evolve.
          </p>
        </section>

        <section className="space-y-3 border-t border-slate-900/[0.08] pt-8">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0A0C10]">
            7. Contact us
          </h2>
          <p>
            Questions about this Privacy Policy? Email{' '}
            <a
              href="mailto:m.huzaifa1abid@gmail.com"
              className="font-medium text-[#0055FF] underline underline-offset-4 break-all"
            >
              m.huzaifa1abid@gmail.com
            </a>{' '}
            or visit the{' '}
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="font-medium text-[#0055FF] underline underline-offset-4"
            >
              Contact page
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
