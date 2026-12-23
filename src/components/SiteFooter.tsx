import { type MouseEvent } from 'react';
import { prefetchViewChunk } from '../lib/assetPreloader';
import { requestOpenCookiePreferences } from '../lib/consent';
import { FEATURE_PATHS } from '../lib/seo';
import { FeatureId } from '../types/portfolio';

interface SiteFooterProps {
  activeFeature: FeatureId;
  onNavigateFeature: (feature: FeatureId) => void;
}

export function SiteFooter({ activeFeature, onNavigateFeature }: SiteFooterProps) {
  const linkClass = (feature?: FeatureId) =>
    `inline-flex min-h-[36px] items-center whitespace-nowrap font-kalam text-[13.5px] sm:text-sm transition-colors duration-150 underline-offset-4 hover:underline decoration-[#C8FF00]/65 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00] rounded px-1 py-0.5 ${
      feature && activeFeature === feature
        ? 'font-bold text-[#C8FF00]'
        : 'text-[#FFFFFF]/85 hover:text-[#C8FF00]'
    }`;

  const handleLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    feature: 'privacy' | 'terms'
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    onNavigateFeature(feature);
  };

  return (
    <footer className="relative z-10 mt-auto border-t border-[#EC4186]/30 bg-gradient-to-r from-[#081C1D]/95 via-[#081C1D]/92 to-[#EC4186]/12 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[96%] flex-col gap-1.5 px-3 pt-4 pb-[5.5rem] sm:max-w-[94%] sm:px-5 sm:py-4 sm:pr-[17.5rem] md:pr-[18rem] lg:max-w-[90%] lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:px-6 lg:pr-[18.5rem] xl:max-w-[min(88%,1520px)] xl:pr-[18.5rem] 2xl:pr-[18.5rem]">
        <p className="font-kalam text-[13.5px] text-[#FFFFFF]/85 sm:text-sm">
          © 2026 Sabarivasan’s Portfolio Website. All Rights Reserved.
        </p>

        <nav aria-label="Footer legal navigation" className="flex flex-wrap items-center gap-x-3.5 gap-y-1 sm:gap-x-5">
          <a
            href={FEATURE_PATHS.privacy}
            data-sfx="custom"
            onPointerEnter={() => prefetchViewChunk('privacy')}
            onFocus={() => prefetchViewChunk('privacy')}
            onClick={(e) => handleLinkClick(e, 'privacy')}
            aria-current={activeFeature === 'privacy' ? 'page' : undefined}
            className={linkClass('privacy')}
          >
            Privacy Policy
          </a>
          <a
            href={FEATURE_PATHS.terms}
            data-sfx="custom"
            onPointerEnter={() => prefetchViewChunk('terms')}
            onFocus={() => prefetchViewChunk('terms')}
            onClick={(e) => handleLinkClick(e, 'terms')}
            aria-current={activeFeature === 'terms' ? 'page' : undefined}
            className={linkClass('terms')}
          >
            Terms &amp; Conditions
          </a>
          <button
            type="button"
            data-sfx="custom"
            onClick={requestOpenCookiePreferences}
            className={linkClass()}
          >
            Cookie Preferences
          </button>
        </nav>
      </div>
    </footer>
  );
}

