import { motion } from 'motion/react';
import { ArrowUpRightIcon } from '../NextGenIcons';
import {
  prefetchModalChunk,
  toAvifUrl,
  toResponsiveItemImageSrcSets,
  warmImage,
} from '../../lib/assetPreloader';
import { PortfolioItem } from '../../types/portfolio';
import { DomainArtwork } from '../DomainArtwork';
import { ProjectImageReveal } from '../ProjectImageReveal';
import { ResilientImage } from '../ResilientImage';
import { TiltCard } from '../TiltCard';

interface AchievementsViewProps {
  achievements: PortfolioItem[];
  onSelectItem: (item: PortfolioItem) => void;
}

export function AchievementsView({
  achievements,
  onSelectItem,
}: AchievementsViewProps) {
  return (
    <section className="mx-auto flex w-full max-w-[96%] flex-1 flex-col justify-between overflow-x-clip px-3 py-5 sm:max-w-[94%] sm:px-5 sm:py-7 lg:max-w-[90%] lg:px-6 lg:py-8 xl:max-w-[min(88%,1520px)]">
      <div className="shrink-0 border-b border-white/25 pb-4 sm:pb-5">
        <div>
          <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
            02 · Achievements &amp; Participation
          </p>
          <h1 className="mt-1.5 font-road-rage text-[2.4rem] font-normal leading-[1.06] tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.4rem] [text-wrap:balance]">
            Certifications, campus participation, and bootcamp milestones
          </h1>
        </div>
      </div>

      <div className="mt-6 flex flex-1 flex-col justify-evenly gap-5 sm:mt-8 sm:gap-6">
        {achievements.map((item, idx) => {
          const isLead = idx === 0;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.09,
                delay: idx * 0.015,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={idx >= 2 ? 'below-fold-defer' : undefined}
            >
              <TiltCard
                maxTiltDeg={2.5}
                glowColor={isLead ? 'lime' : 'pink'}
                className={`glass-surface glass-interactive ${
                  isLead ? 'glass-accent-lime' : 'glass-accent-pink'
                } group overflow-hidden rounded-2xl`}
              >
                <article>
                  <button
                    type="button"
                    data-sfx="custom"
                    onPointerEnter={() => {
                      prefetchModalChunk('projectLightbox');
                      if (item.imageUrl) {
                        warmImage(item.imageUrl, { decode: true, priority: 'high' });
                      }
                    }}
                    onFocus={() => {
                      prefetchModalChunk('projectLightbox');
                      if (item.imageUrl) {
                        warmImage(item.imageUrl, { decode: true, priority: 'high' });
                      }
                    }}
                    onClick={() => onSelectItem(item)}
                    className="touch-press flex w-full flex-col text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#EC4186] md:flex-row md:items-stretch"
                  >
                    {/* Left-side Subject-Matched Visual Panel with Top-Left Index Number */}
                    <div className="relative flex w-full shrink-0 flex-col overflow-hidden border-b border-white/25 bg-gradient-to-br from-[#081C1D]/95 via-[#081C1D]/92 to-[#EC4186]/14 md:w-88 lg:w-96 xl:w-[26rem] md:border-b-0 md:border-r md:border-white/25">
                      <span
                        className={`pointer-events-none absolute left-3.5 top-3.5 z-20 inline-flex items-center rounded-md border px-2.5 py-0.5 font-kalam text-sm font-bold tabular-nums tracking-wider ${
                          isLead
                            ? 'border-[#C8FF00]/75 bg-[#081C1D]/94 text-[#C8FF00] shadow-[0_0_16px_-4px_rgba(200,255,0,0.45)]'
                            : 'border-[#EC4186]/75 bg-[#081C1D]/94 text-[#FFFFFF] shadow-[0_0_16px_-4px_rgba(236,65,134,0.45)]'
                        }`}
                      >
                        {item.indexNumber}
                      </span>

                      <ProjectImageReveal
                        delayMs={idx * 15}
                        className="aspect-[16/10] w-full flex-1 md:aspect-auto md:min-h-[228px]"
                      >
                        {item.imageUrl ? (
                          (() => {
                            const responsiveSrcSets = toResponsiveItemImageSrcSets(item.imageUrl);
                            const isOrgOrCert =
                              item.imageUrl.includes('/assets/certificates/') ||
                              item.imageUrl.includes('/assets/organizations/');
                            const intrinsicWidth = item.imageUrl.includes('/assets/organizations/')
                              ? 560
                              : item.imageUrl.includes('/assets/certificates/')
                                ? 1400
                                : 1672;
                            const intrinsicHeight = item.imageUrl.includes('/assets/organizations/')
                              ? 280
                              : item.imageUrl.includes('/assets/certificates/')
                                ? 990
                                : 941;

                            return item.preserveFullImage ? (
                              <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#081C1D]/60">
                                <div className="relative aspect-[16/9] max-h-full w-full max-w-full overflow-hidden">
                                  <ResilientImage
                                    src={item.imageUrl}
                                    srcSet={responsiveSrcSets.webpSrcSet}
                                    avifSrcSet={responsiveSrcSets.avifSrcSet}
                                    sizes="(max-width: 767px) calc(100vw - 2rem), 416px"
                                    alt={item.imageAlt ?? item.title}
                                    fallbackTitle={item.title}
                                    width={intrinsicWidth}
                                    height={intrinsicHeight}
                                    loading={isLead ? 'eager' : 'lazy'}
                                    fetchPriority={isLead ? 'high' : 'low'}
                                    deferUntilNearViewport={!isLead}
                                    className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                                  />
                                  <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081C1D]/36 via-transparent to-[#EC4186]/8"
                                  />
                                  {item.badgeLogoUrl && (
                                    <span className="pointer-events-none absolute right-2.5 top-2.5 z-20 flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/85 bg-white p-1 shadow-[0_6px_18px_rgba(8,28,29,0.48),0_0_0_2px_rgba(255,255,255,0.45)] sm:h-10 sm:w-10">
                                      <picture className="contents">
                                        {toAvifUrl(item.badgeLogoUrl) && (
                                          <source
                                            srcSet={toAvifUrl(item.badgeLogoUrl)}
                                            type="image/avif"
                                          />
                                        )}
                                        <img
                                          src={item.badgeLogoUrl}
                                          alt={item.badgeLogoAlt ?? `${item.title} logo`}
                                          width={40}
                                          height={40}
                                          className="h-full w-full object-contain"
                                          loading={isLead ? 'eager' : 'lazy'}
                                          fetchPriority={isLead ? undefined : 'low'}
                                          decoding="async"
                                        />
                                      </picture>
                                    </span>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div
                                className={`relative h-full w-full overflow-hidden ${
                                  isOrgOrCert ? 'bg-white p-3' : 'bg-[#081C1D]/60'
                                }`}
                              >
                                <ResilientImage
                                  src={item.imageUrl}
                                  srcSet={responsiveSrcSets.webpSrcSet}
                                  avifSrcSet={responsiveSrcSets.avifSrcSet}
                                  sizes="(max-width: 767px) calc(100vw - 2rem), 416px"
                                  alt={item.imageAlt ?? item.title}
                                  fallbackTitle={item.title}
                                  width={intrinsicWidth}
                                  height={intrinsicHeight}
                                  loading={isLead ? 'eager' : 'lazy'}
                                  fetchPriority={isLead ? 'high' : 'low'}
                                  deferUntilNearViewport={!isLead}
                                  className={`h-full w-full transition-transform duration-500 ease-out ${
                                    isOrgOrCert
                                      ? 'object-contain group-hover:scale-[1.02]'
                                      : 'object-cover object-center group-hover:scale-[1.03]'
                                  }`}
                                />
                                {!isOrgOrCert && (
                                  <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081C1D]/46 via-transparent to-[#EC4186]/8"
                                  />
                                )}
                              </div>
                            );
                          })()
                        ) : (
                          <DomainArtwork
                            category={item.category}
                            indexNumber={item.indexNumber}
                            isLead={isLead}
                          />
                        )}
                      </ProjectImageReveal>
                    </div>

                    {/* Right-side Achievement Details */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between p-5 sm:p-7">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 font-kalam text-sm text-[#FFFFFF]/85 sm:text-[15px]">
                          <span className="text-[#FFFFFF]">{item.organization}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-kalam text-[#C8FF00] tabular-nums">
                            {item.timeframe}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.location}</span>
                        </div>

                        <div className="mt-2.5 flex items-start justify-between gap-3 sm:gap-4">
                          <h2
                            className={`font-road-rage font-normal tracking-wide text-[#FF3B30] ${
                              isLead ? 'text-3xl sm:text-[2.25rem]' : 'text-[1.75rem] sm:text-[2rem]'
                            }`}
                          >
                            {item.title}
                          </h2>
                          <ArrowUpRightIcon
                            surface="dark"
                            tone="lime"
                            aria-hidden="true"
                            className="mt-1 h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </div>

                        <p className="mt-3 font-kalam text-[15.5px] leading-relaxed text-[#FFFFFF]/90 sm:text-[16.5px]">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-white/25 pt-3.5 font-kalam text-sm text-[#C8FF00] sm:text-[14.5px]">
                        {item.highlights.join(' · ')}
                      </div>
                    </div>
                  </button>
                </article>
              </TiltCard>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
