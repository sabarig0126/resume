import { PROFILE } from '../data/projects';
import { prefetchViewChunk } from '../lib/assetPreloader';
import { requestOpenCookiePreferences } from '../lib/consent';
import { FeatureId } from '../types/portfolio';

interface SiteFooterProps {
  activeFeature: FeatureId;
  onNavigateFeature: (feature: FeatureId) => void;
}

export function SiteFooter({ activeFeature, onNavigateFeature }: SiteFooterProps) {
  const linkClass = (feature: FeatureId) =>
    `inline-flex min-h-[36px] items-center whitespace-nowrap font-kalam text-[13.5px] sm:text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00] rounded px-1 py-0.5 ${
      activeFeature === feature
        ? 'font-bold text-[#C8FF00]'
        : 'text-[#FFFFFF]/85 hover:text-[#C8FF00]'
    }`;

  return (
    <footer className="relative z-10 mt-auto border-t border-[#EC4186]/30 bg-gradient-to-r from-[#081C1D]/95 via-[#081C1D]/92 to-[#EC4186]/12 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[96%] flex-col gap-3 px-3 pt-4 pb-[5.5rem] sm:max-w-[94%] sm:px-5 sm:py-4 sm:pr-[17.5rem] md:pr-[18rem] lg:max-w-[90%] lg:flex-row lg:items-center lg:justify-between lg:px-6 lg:pr-[18.5rem] xl:max-w-[min(88%,1520px)] xl:pr-[18.5rem] 2xl:pr-[18.5rem]">
        <p className="font-kalam text-[13.5px] text-[#FFFFFF]/85 sm:text-sm">
          © {new Date().getFullYear()} {PROFILE.name} · AI &amp; Data Science Portfolio
        </p>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 sm:gap-x-4">
          <button
            type="button"
            data-sfx="custom"
            onPointerEnter={() => prefetchViewChunk('overview')}
            onFocus={() => prefetchViewChunk('overview')}
            onClick={() => onNavigateFeature('overview')}
            className={linkClass('overview')}
          >
            Overview
          </button>
          <button
            type="button"
            data-sfx="custom"
            onPointerEnter={() => prefetchViewChunk('projects')}
            onFocus={() => prefetchViewChunk('projects')}
            onClick={() => onNavigateFeature('projects')}
            className={linkClass('projects')}
          >
            Projects
          </button>
          <button
            type="button"
            data-sfx="custom"
            onPointerEnter={() => prefetchViewChunk('contact')}
            onFocus={() => prefetchViewChunk('contact')}
            onClick={() => onNavigateFeature('contact')}
            className={linkClass('contact')}
          >
            Contact
          </button>
          <button
            type="button"
            data-sfx="custom"
            onPointerEnter={() => prefetchViewChunk('privacy')}
            onFocus={() => prefetchViewChunk('privacy')}
            onClick={() => onNavigateFeature('privacy')}
            className={linkClass('privacy')}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            data-sfx="custom"
            onPointerEnter={() => prefetchViewChunk('terms')}
            onFocus={() => prefetchViewChunk('terms')}
            onClick={() => onNavigateFeature('terms')}
            className={linkClass('terms')}
          >
            Terms &amp; Conditions
          </button>
          <button
            type="button"
            data-sfx="custom"
            onClick={requestOpenCookiePreferences}
            className="inline-flex min-h-[36px] items-center whitespace-nowrap font-kalam text-[13.5px] text-[#FFFFFF]/85 transition-colors hover:text-[#C8FF00] sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00] rounded px-1 py-0.5"
          >
            Cookie Preferences
          </button>
        </nav>
      </div>
    </footer>
  );
}
