import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { isAnalyticsConfigured } from '../lib/analytics';
import {
  type ConsentPreferences,
  readConsent,
  saveConsent,
  subscribeOpenCookiePreferences,
} from '../lib/consent';
import { soundEffects } from '../lib/soundEffects';
import { FeatureId } from '../types/portfolio';

interface CookieConsentBannerProps {
  onNavigateFeature: (feature: FeatureId) => void;
  onConsentChange: (prefs: ConsentPreferences) => void;
}

export function CookieConsentBanner({
  onNavigateFeature,
  onConsentChange,
}: CookieConsentBannerProps) {
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  useEffect(() => {
    const existing = readConsent();
    if (!existing) {
      setVisible(true);
      setAnalyticsEnabled(false);
    } else {
      setAnalyticsEnabled(existing.analytics);
    }

    return subscribeOpenCookiePreferences(() => {
      const latest = readConsent();
      setAnalyticsEnabled(latest?.analytics ?? false);
      setShowPrefs(true);
      setVisible(true);
      soundEffects.playModalOpen();
    });
  }, []);

  const handleAcceptAll = () => {
    soundEffects.playSparkle();
    const saved = saveConsent(true);
    setAnalyticsEnabled(true);
    setVisible(false);
    setShowPrefs(false);
    onConsentChange(saved);
  };

  const handleRejectNonEssential = () => {
    soundEffects.playModalClose();
    const saved = saveConsent(false);
    setAnalyticsEnabled(false);
    setVisible(false);
    setShowPrefs(false);
    onConsentChange(saved);
  };

  const handleSavePreferences = () => {
    soundEffects.playSparkle();
    const saved = saveConsent(analyticsEnabled);
    setVisible(false);
    setShowPrefs(false);
    onConsentChange(saved);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          role="region"
          aria-label="Cookie consent preferences"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-20 left-3 right-3 z-30 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-md"
        >
          <div className="glass-surface-strong glass-accent-pink rounded-2xl border border-white/38 bg-gradient-to-br from-[#38124A]/95 via-[#38124A]/92 to-[#EC4186]/18 p-4 text-xs text-white shadow-[0_24px_56px_-14px_rgba(56,18,74,0.82),inset_0_1.5px_0_rgba(255,255,255,0.58)] backdrop-blur-2xl sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="font-caveat text-lg font-normal tracking-wide text-[#FEF309]">
                Cookie &amp; Privacy Choices
              </p>
            </div>
            <p className="mt-1.5 font-kalam text-[13px] leading-relaxed text-[#FCEBF3]">
              Essential browser storage keeps your preferences working. Optional analytics stays disabled unless you choose Accept or enable it in Preferences.{' '}
              <button
                type="button"
                data-sfx="custom"
                onClick={() => onNavigateFeature('privacy')}
                className="underline decoration-[#FF9900]/80 underline-offset-2 text-[#FEF309] hover:text-white cursor-pointer"
              >
                Privacy Policy
              </button>
            </p>

            {showPrefs && (
              <div className="mt-3 space-y-2 rounded-xl border border-white/25 bg-[#38124A]/78 p-3 shadow-inner">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-white">Essential Storage</p>
                    <p className="text-[11.5px] text-[#FCEBF3]/85">
                      Always active for consent &amp; session security
                    </p>
                  </div>
                  <span className="rounded-md border border-[#FEF309]/45 bg-[#FEF309]/18 px-2 py-0.5 text-[11px] font-bold text-[#FEF309]">
                    Active
                  </span>
                </div>

                <label className="flex items-center justify-between gap-3 border-t border-white/20 pt-2 cursor-pointer">
                  <div>
                    <span className="block font-bold text-white">
                      Optional Analytics
                    </span>
                    <span className="block text-[11.5px] text-[#FCEBF3]/85">
                      {isAnalyticsConfigured()
                        ? 'Privacy-conscious page view metrics'
                        : 'Ready when analytics ID is configured'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={analyticsEnabled}
                    onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                    aria-label="Enable optional analytics cookies"
                    className="h-4 w-4 accent-[#FF9900] cursor-pointer"
                  />
                </label>
              </div>
            )}

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-sfx="custom"
                onClick={handleAcceptAll}
                className="touch-press inline-flex min-h-[38px] flex-1 items-center justify-center rounded-xl border border-white/65 bg-gradient-to-r from-[#FF9900] via-[#FF9900] to-[#FEF309] px-3 py-1.5 font-kalam text-xs font-bold text-[#38124A] shadow-[0_8px_20px_-6px_rgba(56,18,74,0.65),inset_0_1px_0_rgba(255,255,255,0.7)] hover:brightness-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900]"
              >
                Accept
              </button>
              <button
                type="button"
                data-sfx="custom"
                onClick={handleRejectNonEssential}
                className="touch-press inline-flex min-h-[38px] flex-1 items-center justify-center rounded-xl border border-white/35 bg-white/12 px-3 py-1.5 font-kalam text-xs font-semibold text-white hover:border-[#FF9900] hover:bg-[#FF9900]/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900]"
              >
                Reject
              </button>
              {showPrefs ? (
                <button
                  type="button"
                  data-sfx="custom"
                  onClick={handleSavePreferences}
                  className="touch-press inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[#EC4186]/50 bg-[#EC4186]/28 px-3 py-1.5 font-kalam text-xs font-bold text-white hover:bg-[#EC4186]/42 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900]"
                >
                  Save
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPrefs(true)}
                  className="touch-press inline-flex min-h-[38px] items-center justify-center rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 font-kalam text-xs font-semibold text-[#FCEBF3] hover:border-white/50 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900]"
                >
                  Preferences
                </button>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
