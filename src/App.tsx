import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { AdPlaceholder } from './components/AdPlaceholder';
import { BlogPage } from './components/BlogPage';
import { ContactPage } from './components/ContactPage';
import { CONSENT_STORAGE_KEY, type ConsentChoice, CookieBanner } from './components/CookieBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeSeoSections } from './components/HomeSeoSections';
import { PrivacyPage } from './components/PrivacyPage';
import { QrGeneratorTool } from './components/QrGeneratorTool';
import { QR_BLOG_POSTS } from './data/qrBlogPosts';
import { useRouter } from './lib/router';
import { SITE_ORIGIN } from './lib/useDocumentMeta';

const HOME_META = {
  title: 'QR Code Generator — Free, No Expiration, No Sign-Up',
  description:
    'Free static QR code generator with no expiration and no sign-up. Create URL, Text, Wi-Fi, Email, Phone, SMS, and vCard QR codes with custom colors, centered logo, and PNG/SVG export directly in your browser.',
};

function readStoredConsent(): ConsentChoice {
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'accepted' || val === 'declined') return val;
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const { pathname, route, navigate } = useRouter();
  const [toast, setToast] = useState<string | null>(null);
  const [cookieConsent, setCookieConsent] = useState<ConsentChoice>(() =>
    typeof window !== 'undefined' ? readStoredConsent() : null,
  );
  const [bannerForcedOpen, setBannerForcedOpen] = useState(false);

  useEffect(() => {
    if (route.name === 'home') {
      document.title = HOME_META.title;
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute('content', HOME_META.description);
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', HOME_META.title);
      document
        .querySelector('meta[property="og:description"]')
        ?.setAttribute('content', HOME_META.description);
      document
        .querySelector('meta[name="twitter:title"]')
        ?.setAttribute('content', HOME_META.title);
      document
        .querySelector('meta[name="twitter:description"]')
        ?.setAttribute('content', HOME_META.description);
      const canonicalHref = `${SITE_ORIGIN}/`;
      let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', canonicalHref);
      document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalHref);
    } else if (route.name === 'not-found') {
      document.title = 'Page Not Found — QR Code Generator';
    }
  }, [route.name]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2800);
  }, []);

  const handleSaveConsent = useCallback(
    (choice: 'accepted' | 'declined') => {
      setCookieConsent(choice);
      setBannerForcedOpen(false);
      try {
        window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
      } catch {
        // Ignore storage errors in restricted browsing modes
      }
      showToast(
        choice === 'accepted' ? 'Cookie preferences saved.' : 'Non-essential cookies declined.',
      );
    },
    [showToast],
  );

  const handleOpenCookiePreferences = useCallback(() => {
    setBannerForcedOpen(true);
  }, []);

  const handleNavigate = useCallback(
    (path: string, hash?: string) => {
      navigate(path, { hash });
    },
    [navigate],
  );

  const showCookieBanner = cookieConsent === null || bannerForcedOpen;

  return (
    <div id="top" className="flex min-h-screen flex-col overflow-x-clip bg-[#FBFBFD] text-[#0A0C10]">
      <Header currentPath={pathname} onNavigate={handleNavigate} />

      <div className="flex-1">
        {route.name === 'blog' && <BlogPage onNavigate={(path) => handleNavigate(path)} />}
        {route.name === 'blog-post' && (
          <BlogPage slug={route.slug} onNavigate={(path) => handleNavigate(path)} />
        )}
        {route.name === 'about' && <AboutPage onNavigate={(path) => handleNavigate(path)} />}
        {route.name === 'privacy' && (
          <PrivacyPage
            onOpenCookiePreferences={handleOpenCookiePreferences}
            onNavigate={(path) => handleNavigate(path)}
          />
        )}
        {route.name === 'contact' && <ContactPage onShowToast={showToast} />}
        {route.name === 'not-found' && (
          <main className="mx-auto max-w-2xl px-5 py-24 text-center sm:px-8 sm:py-32 animate-fade-rise">
            <p className="font-mono text-xs font-medium text-[#868C98]">404</p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#0A0C10] sm:text-4xl">
              Page not found
            </h1>
            <p className="mt-3 text-[16px] text-[#525866]">
              We couldn’t find{' '}
              <code className="font-mono text-sm text-[#0A0C10]">{route.path}</code>. Head back to
              create a free static QR code.
            </p>
            <button
              type="button"
              onClick={() => handleNavigate('/')}
              className="mt-8 inline-flex h-11 items-center rounded-full bg-[#0055FF] px-6 text-sm font-medium text-white transition-colors hover:bg-[#0044CC] cursor-pointer"
            >
              Back to QR Code Generator
            </button>
          </main>
        )}

        {route.name === 'home' && (
          <>
            <main className="mx-auto max-w-6xl px-5 sm:px-8">
              {/* Centered Gallery Hero */}
              <section className="pt-14 pb-10 text-center sm:pt-20 sm:pb-14">
                <p className="animate-fade-rise text-xs font-medium text-[#525866]">
                  100% client-side static codes · PNG &amp; vector SVG
                </p>

                <h1 className="animate-fade-rise-delay-1 mx-auto mt-5 max-w-4xl font-display text-[clamp(2.2rem,5.2vw,4rem)] font-bold leading-[1.06] tracking-[-0.036em] text-[#0A0C10] text-balance">
                  QR Code Generator — Free, No Expiration, No Sign-Up
                </h1>

                <p className="animate-fade-rise-delay-1 mx-auto mt-5 max-w-2xl text-[16px] leading-[1.6] text-[#525866] sm:text-[18px]">
                  Create permanent QR codes for URLs, Wi-Fi, Text, Email, Phone, SMS, and vCard
                  contacts with custom colors, contrast checks, and centered logo export directly in
                  your browser.
                </p>

                <div className="animate-fade-rise-delay-2 mt-7 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById('generator')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                    className="inline-flex h-12 items-center justify-center rounded-full bg-[#0055FF] px-7 text-[15px] font-medium text-white shadow-[0_12px_28px_-10px_rgba(0,85,255,0.5)] transition-all duration-150 hover:bg-[#0044CC] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                  >
                    Start creating
                  </button>
                </div>
              </section>

              {/* Hero Interactive Tool */}
              <div className="animate-fade-rise-delay-2 mx-auto max-w-6xl">
                <QrGeneratorTool onShowToast={showToast} />
              </div>

              {/* Honest AdSense-prep reserved container (no publisher ID / no script) */}
              <AdPlaceholder slotLabel="Horizontal banner slot (AdSense prep — no active ads)" />
            </main>

            <HomeSeoSections />

            {/* Blog Teaser */}
            <section
              aria-labelledby="latest-guides-heading"
              className="border-t border-slate-900/[0.06] bg-[#F4F5F8] py-20 sm:py-24"
            >
              <div className="mx-auto max-w-6xl px-5 sm:px-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2
                      id="latest-guides-heading"
                      className="font-display text-2xl font-bold tracking-[-0.025em] text-[#0A0C10] sm:text-3xl"
                    >
                      Guides from the blog
                    </h2>
                    <p className="mt-1.5 text-[15px] text-[#525866]">
                      Practical tips on static QR codes, print sizing, contrast, logos, and formats.
                    </p>
                  </div>
                  <a
                    href="/blog"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/blog');
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0055FF] hover:text-[#0044CC] whitespace-nowrap"
                  >
                    View all 10 guides
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>

                <div className="mt-10 grid gap-6 md:grid-cols-3">
                  {QR_BLOG_POSTS.slice(0, 3).map((post) => (
                    <a
                      key={post.slug}
                      href={`/blog/${post.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(`/blog/${post.slug}`);
                      }}
                      className="surface-card surface-card-interactive flex flex-col justify-between rounded-[24px] p-7"
                    >
                      <div>
                        <p className="text-xs text-[#868C98]">
                          {post.category} · {post.readTime}
                        </p>
                        <h3 className="mt-3 font-display text-[17px] font-semibold leading-snug text-[#0A0C10]">
                          {post.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#525866] line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>
                      <span className="mt-5 text-xs font-medium text-[#0055FF]">Read guide →</span>
                    </a>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </div>

      <Footer
        onNavigate={handleNavigate}
        onOpenCookiePreferences={handleOpenCookiePreferences}
      />

      <CookieBanner
        visible={showCookieBanner}
        onAccept={() => handleSaveConsent('accepted')}
        onDecline={() => handleSaveConsent('declined')}
        onOpenPrivacy={() => handleNavigate('/privacy')}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`animate-toast-in fixed left-1/2 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-full bg-[#0A0C10] px-5 py-3 text-xs font-medium text-white shadow-[0_14px_34px_-10px_rgba(10,12,16,0.45)] ${
            showCookieBanner ? 'bottom-28 sm:bottom-24' : 'bottom-6'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
