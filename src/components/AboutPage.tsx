import { useDocumentMeta } from '../lib/useDocumentMeta';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  useDocumentMeta({
    title: 'About Us — QR Code Generator',
    description:
      'Learn why QR Code Generator was built as a free, static, zero-expiration QR tool that encodes every payload and logo locally inside your browser.',
    path: '/about',
  });

  return (
    <main className="mx-auto max-w-4xl px-5 pt-16 pb-24 sm:px-8 sm:pt-24 sm:pb-32">
      <header className="max-w-2xl animate-fade-rise">
        <p className="text-xs font-medium text-[#525866]">About Us</p>
        <h1 className="mt-4 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#0A0C10] text-balance">
          QR codes should belong to you, permanently.
        </h1>
        <p className="mt-5 text-[18px] leading-[1.6] text-[#525866]">
          QR Code Generator is a free, independent web tool built to create permanent static QR
          codes—with no expiration timers, no tracking redirects, no sign-ups, and no server uploads.
        </p>
      </header>

      <div className="mt-16 grid gap-6 sm:grid-cols-3 animate-fade-rise-delay-1">
        <div className="surface-card rounded-[24px] p-7">
          <h2 className="font-display text-lg font-semibold text-[#0A0C10]">Static forever</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#525866]">
            Your URL, Wi-Fi login, contact card, or message is encoded directly into the QR matrix.
            No third-party link shortener can shut it down later.
          </p>
        </div>
        <div className="surface-card rounded-[24px] p-7">
          <h2 className="font-display text-lg font-semibold text-[#0A0C10]">Local by design</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#525866]">
            Matrix encoding, contrast checks, logo compositing, and PNG/SVG exports all run
            strictly inside your browser tab using client-side JavaScript.
          </p>
        </div>
        <div className="surface-card rounded-[24px] p-7">
          <h2 className="font-display text-lg font-semibold text-[#0A0C10]">Print-ready output</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#525866]">
            Download clean merged-path SVGs for signage and packaging, or crisp high-resolution PNG
            images up to 2048 × 2048 pixels.
          </p>
        </div>
      </div>

      <section className="mt-16 space-y-5 border-t border-slate-900/[0.08] pt-12">
        <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#0A0C10]">
          Why we built this tool
        </h2>
        <p className="text-[16px] leading-[1.75] text-[#434956]">
          Too many QR code generators advertise "free" downloads, only to route printed flyers
          through a paid redirect service that expires weeks later. We built QR Code Generator to
          give individuals, small businesses, educators, and designers a straightforward utility
          that produces clean, standards-compliant static codes in seconds.
        </p>
        <p className="text-[16px] leading-[1.75] text-[#434956]">
          Alongside the generator, we maintain ten practical guides on our{' '}
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="font-medium text-[#0055FF] underline underline-offset-4 hover:text-[#0044CC]"
          >
            blog
          </a>{' '}
          covering error correction, Wi-Fi and vCard formats, color contrast, logo sizing, PNG vs
          SVG export, and safe scanning habits.
        </p>
      </section>

      <section className="mt-12 space-y-4 border-t border-slate-900/[0.08] pt-12">
        <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#0A0C10]">
          Maintainer &amp; contact
        </h2>
        <p className="text-[16px] leading-[1.75] text-[#434956]">
          QR Code Generator is maintained independently by Huzaifa Abid. For feedback, feature
          suggestions, bug reports, or privacy inquiries, email{' '}
          <a
            href="mailto:m.huzaifa1abid@gmail.com"
            className="font-medium text-[#0055FF] underline underline-offset-4 hover:text-[#0044CC] break-all"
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
            className="font-medium text-[#0055FF] underline underline-offset-4 hover:text-[#0044CC]"
          >
            Contact page
          </a>
          .
        </p>
      </section>
    </main>
  );
}
