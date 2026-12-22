interface FooterProps {
  onNavigate: (path: string, hash?: string) => void;
  onOpenCookiePreferences: () => void;
}

export function Footer({ onNavigate, onOpenCookiePreferences }: FooterProps) {
  const linkClass =
    'text-sm text-[#525866] transition-colors hover:text-[#0A0C10] whitespace-nowrap';

  return (
    <footer className="border-t border-slate-900/[0.06] bg-[#FBFBFD]">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="font-display text-lg font-bold tracking-[-0.02em] text-[#0A0C10]"
            >
              QR Code Generator
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#525866]">
              Free static QR code generator with no expiration and no sign-up. Build URL, Wi-Fi,
              Email, Phone, SMS, Text, and vCard codes privately in your browser.
            </p>
            <p className="mt-4 text-sm text-[#525866]">
              <a
                href="mailto:m.huzaifa1abid@gmail.com"
                className="font-medium text-[#0A0C10] underline decoration-slate-300 underline-offset-4 transition-colors hover:text-[#0055FF] hover:decoration-[#0055FF] break-all"
              >
                m.huzaifa1abid@gmail.com
              </a>
            </p>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold text-[#868C98]">Product</h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/');
                  }}
                  className={linkClass}
                >
                  QR Generator
                </a>
              </li>
              <li>
                <a
                  href="/#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'how-it-works');
                  }}
                  className={linkClass}
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="/#types"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'types');
                  }}
                  className={linkClass}
                >
                  QR Types
                </a>
              </li>
              <li>
                <a
                  href="/#faq"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'faq');
                  }}
                  className={linkClass}
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold text-[#868C98]">Resources</h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="/blog"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/blog');
                  }}
                  className={linkClass}
                >
                  Blog
                </a>
              </li>
              <li>
                <a
                  href="/blog/static-vs-dynamic-qr-codes"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/blog/static-vs-dynamic-qr-codes');
                  }}
                  className={linkClass}
                >
                  Static vs Dynamic
                </a>
              </li>
              <li>
                <a
                  href="/blog/wifi-qr-code-format-guide"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/blog/wifi-qr-code-format-guide');
                  }}
                  className={linkClass}
                >
                  Wi-Fi QR Guide
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold text-[#868C98]">Company &amp; Legal</h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/about');
                  }}
                  className={linkClass}
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/privacy');
                  }}
                  className={linkClass}
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className={linkClass}
                >
                  Contact Us
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="text-sm text-[#525866] transition-colors hover:text-[#0A0C10] cursor-pointer"
                >
                  Cookie preferences
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-slate-900/[0.06] pt-8 text-xs text-[#868C98] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} QR Code Generator. All rights reserved.</p>
          <p>Client-side only · No expiration · No sign-up required</p>
        </div>
      </div>
    </footer>
  );
}
