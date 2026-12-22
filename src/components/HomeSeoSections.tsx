import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { HOW_IT_WORKS_STEPS, QR_FAQ_ITEMS, QR_TYPES_LIST } from '../data/qrSeoContent';

export function HomeSeoSections() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="mt-24 sm:mt-32">
      {/* How it works */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="scroll-mt-20 border-t border-slate-900/[0.06] bg-white py-20 sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#0055FF]">How it works</p>
            <h2
              id="how-it-works-heading"
              className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#0A0C10] sm:text-4xl text-balance"
            >
              From input to print-ready QR code in three steps.
            </h2>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div key={step.number} className="border-t border-slate-900/[0.08] pt-6">
                <p className="font-mono text-xs font-semibold tabular-nums text-[#0055FF]">
                  {step.number}
                </p>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.02em] text-[#0A0C10]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#525866]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported QR Types */}
      <section
        id="types"
        aria-labelledby="types-heading"
        className="scroll-mt-20 border-t border-slate-900/[0.06] bg-[#F4F5F8] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2
              id="types-heading"
              className="font-display text-3xl font-bold tracking-[-0.03em] text-[#0A0C10] sm:text-4xl text-balance"
            >
              Seven static QR code formats
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#525866]">
              Every payload is properly escaped in your browser so iPhone and Android cameras decode
              it natively on the first scan.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {QR_TYPES_LIST.map((item, idx) => (
              <div
                key={item.title}
                className={`surface-card rounded-[24px] p-7 ${
                  idx === 6 ? 'sm:col-span-2 lg:col-span-3 lg:flex lg:items-center lg:justify-between lg:gap-8' : ''
                }`}
              >
                <div>
                  <p className="font-mono text-[11px] text-[#868C98]">{item.format}</p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#0A0C10]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525866]">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Asymmetric Bento */}
      <section
        id="features"
        aria-labelledby="features-heading"
        className="scroll-mt-20 border-t border-slate-900/[0.06] bg-[#FBFBFD] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <h2
              id="features-heading"
              className="font-display text-3xl font-bold tracking-[-0.03em] text-[#0A0C10] sm:text-4xl text-balance"
            >
              Built for reliability and privacy
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#525866]">
              No redirect links, no scan quotas, and no hidden accounts—just crisp standards-compliant
              QR codes you own permanently.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            <div className="surface-card surface-card-interactive rounded-[28px] p-8 sm:p-10 lg:col-span-7">
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0A0C10]">
                True vector SVG &amp; high-res PNG
              </h3>
              <p className="mt-2.5 max-w-lg text-[15px] leading-relaxed text-[#525866]">
                Export clean merged-path SVGs that scale infinitely for signage, menus, and
                packaging—or crisp PNG images from 256 px up to 2048 px. Uploaded center logos are
                embedded directly into both formats.
              </p>
            </div>

            <div className="surface-card surface-card-interactive rounded-[28px] p-8 sm:p-10 lg:col-span-5">
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0A0C10]">
                Live contrast checks
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#525866]">
                Real-time WCAG luminance calculation warns you immediately if foreground/background
                colors are inverted or too faint for smartphone cameras.
              </p>
            </div>

            <div className="surface-card surface-card-interactive rounded-[28px] p-8 sm:p-10 lg:col-span-5">
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0A0C10]">
                Zero expiration
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#525866]">
                Because your payload sits directly inside the QR matrix, printed codes keep working
                years from now even if you never revisit this site.
              </p>
            </div>

            <div className="surface-card surface-card-interactive rounded-[28px] p-8 sm:p-10 lg:col-span-7">
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0A0C10]">
                100% browser-side privacy
              </h3>
              <p className="mt-2.5 max-w-lg text-[15px] leading-relaxed text-[#525866]">
                Wi-Fi passwords, private contact cards, internal links, and brand logos never leave
                your device. All matrix generation and image compositing happen locally in memory.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="scroll-mt-20 border-t border-slate-900/[0.06] bg-white py-20 sm:py-28"
      >
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2
              id="faq-heading"
              className="font-display text-3xl font-bold tracking-[-0.03em] text-[#0A0C10] sm:text-4xl text-balance"
            >
              Frequently asked questions
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#525866]">
              Everything to know about static QR codes, error correction, contrast, and downloads.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-slate-900/[0.08] border-t border-b border-slate-900/[0.08]">
            {QR_FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full min-h-[64px] items-center justify-between gap-6 py-5 text-left cursor-pointer group"
                  >
                    <span className="font-display text-[16px] font-semibold tracking-[-0.01em] text-[#0A0C10] transition-colors group-hover:text-[#0055FF]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#868C98] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0055FF]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="animate-panel-in pb-6 pr-8 text-[15px] leading-[1.7] text-[#525866]">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
