import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckVerifiedIcon,
  CpuIcon,
  ExternalPortalIcon,
  GitHubOctoIcon,
  RocketIcon,
} from '../NextGenIcons';
import { VERIFIED_PROJECTS } from '../../data/projects';
import { prefetchViewChunk } from '../../lib/assetPreloader';
import { triggerCrystalBurst } from '../../lib/glassEffects';
import { soundEffects } from '../../lib/soundEffects';
import { FeatureId } from '../../types/portfolio';
import { TiltCard } from '../TiltCard';

interface ProjectsViewProps {
  onNavigateFeature: (feature: FeatureId) => void;
}

type ProjectSelectionId = 'pearl-ai' | 'portfolio-website' | 'coming-soon';

export function ProjectsView({
  onNavigateFeature,
}: ProjectsViewProps) {
  const [selectedProject, setSelectedProject] =
    useState<ProjectSelectionId>('pearl-ai');

  const activeVerifiedProject = VERIFIED_PROJECTS.find(
    (project) => project.id === selectedProject
  );

  const handleSelectProject = (
    id: ProjectSelectionId,
    el?: HTMLButtonElement | null
  ) => {
    if (el) {
      triggerCrystalBurst(el, 'sparkle');
    }
    soundEffects.playGlassInteract();
    setSelectedProject(id);
  };

  return (
    <section className="mx-auto flex w-full max-w-[96%] flex-1 flex-col overflow-x-clip px-3 py-5 sm:max-w-[94%] sm:px-5 sm:py-7 lg:max-w-[90%] lg:px-6 lg:py-8 xl:max-w-[min(88%,1520px)]">
      <div className="shrink-0 border-b border-white/25 pb-4 sm:pb-5">
        <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
          06 · Projects
        </p>
        <h1 className="mt-1.5 font-road-rage text-[2.4rem] font-normal leading-[1.06] tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.4rem] [text-wrap:balance]">
          Projects &amp; Builds
        </h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 flex flex-1 flex-col gap-6 sm:mt-7"
      >
        <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5">
          {/* Left Project List Sidebar */}
          <aside
            aria-label="Project list"
            className="glass-surface glass-accent-lime flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-5 lg:col-span-3"
          >
            <div>
              <p className="border-b border-white/20 pb-2.5 font-caveat text-2xl font-normal tracking-wide text-[#FEF309]">
                Project List
              </p>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {VERIFIED_PROJECTS.map((project) => {
                  const isActive = selectedProject === project.id;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      data-sfx="custom"
                      aria-pressed={isActive}
                      onClick={(e) => handleSelectProject(project.id, e.currentTarget)}
                      className={`touch-press group flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186] ${
                        isActive
                          ? 'border-[#C8FF00] bg-[#C8FF00]/16 text-[#FFFFFF] shadow-[0_0_20px_-6px_rgba(200,255,0,0.42),inset_0_1px_0_rgba(255,255,255,0.4)]'
                          : 'border-white/25 bg-[#081C1D]/60 text-[#FFFFFF]/88 hover:border-[#EC4186]/70 hover:bg-white/10'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block font-kalam text-[17px] font-bold leading-snug tracking-wide text-[#FFFFFF] tabular-nums">
                          {project.navTitle}
                        </span>
                        <span className="mt-0.5 block font-kalam text-[13.5px] text-[#C8FF00] sm:text-sm">
                          {project.subtitle}
                        </span>
                      </div>
                      <ArrowRightIcon
                        surface="dark"
                        tone={isActive ? 'lime' : 'silver'}
                        className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                          isActive
                            ? 'translate-x-0.5'
                            : 'group-hover:translate-x-0.5'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 border-t border-white/20 pt-4">
              <button
                type="button"
                data-sfx="custom"
                aria-pressed={selectedProject === 'coming-soon'}
                onClick={(e) => handleSelectProject('coming-soon', e.currentTarget)}
                className={`touch-press group flex min-h-[56px] w-full flex-col justify-center rounded-xl border px-4 py-3 text-left transition-all duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186] ${
                  selectedProject === 'coming-soon'
                    ? 'border-[#EC4186] bg-[#EC4186]/18 text-[#FFFFFF] shadow-[0_0_20px_-6px_rgba(236,65,134,0.42),inset_0_1px_0_rgba(255,255,255,0.35)]'
                    : 'border-white/20 bg-[#081C1D]/50 text-[#FFFFFF]/85 hover:border-[#EC4186]/65 hover:bg-white/[0.08]'
                }`}
              >
                <span className="font-caveat text-[1.4rem] font-normal leading-tight tracking-wide text-[#FEF309]">
                  Coming Soon
                </span>
                <span className="mt-1 font-kalam text-[13.5px] leading-snug text-[#FFFFFF]/85 sm:text-sm">
                  Currently building more projects
                </span>
              </button>
            </div>
          </aside>

          {/* Right Project Detail Showcase */}
          <div className="flex min-w-0 flex-col lg:col-span-9">
            <TiltCard
              maxTiltDeg={2.4}
              glowColor="pink"
              scaleOnHover={1.005}
              className="glass-surface-strong glass-interactive glass-accent-pink flex flex-1 flex-col justify-between rounded-2xl p-5 sm:p-7 lg:p-8"
            >
              {activeVerifiedProject ? (
                <div className="relative z-20 grid flex-1 grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-7">
                  {/* Left Column: Title, Description, Technology, Status & Launch Buttons */}
                  <div className="flex h-full min-w-0 flex-col justify-between gap-6 lg:col-span-6 xl:col-span-7">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-kalam">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#C8FF00] tabular-nums">
                          <RocketIcon surface="dark" tone="lime" className="h-4.5 w-4.5 shrink-0" />
                          <span>{activeVerifiedProject.categoryLabel}</span>
                        </span>
                        <span aria-hidden="true" className="text-white/40">
                          ·
                        </span>
                        <span className="font-semibold text-[#FFFFFF]/82">
                          Live Web App
                        </span>
                      </div>

                      <h2 className="mt-3.5 font-road-rage text-[2.6rem] font-normal leading-none tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.6rem]">
                        {activeVerifiedProject.title}
                      </h2>

                      <p className="mt-3 max-w-2xl font-kalam text-base leading-relaxed text-[#FFFFFF]/90 sm:mt-4 sm:text-lg">
                        {activeVerifiedProject.description}
                      </p>

                      {/* Technology & Project Status Metadata Cards */}
                      <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-white/25 pt-5 sm:grid-cols-2 sm:gap-4">
                        <div className="flex flex-col justify-between rounded-xl border border-white/25 bg-[#081C1D]/65 p-3.5 sm:p-4">
                          <dt className="flex items-center gap-2 font-caveat text-xl font-normal tracking-wide text-[#FEF309] sm:text-[1.35rem]">
                            <CpuIcon surface="dark" tone="pink" className="h-4.5 w-4.5 shrink-0" />
                            <span>Technology</span>
                          </dt>
                          <dd className="mt-1.5 font-kalam text-[15.5px] font-semibold text-[#FFFFFF] sm:text-base">
                            {activeVerifiedProject.technology}
                          </dd>
                        </div>

                        <div className="flex flex-col justify-between rounded-xl border border-[#EC4186]/40 bg-[#081C1D]/65 p-3.5 sm:p-4">
                          <dt className="font-caveat text-xl font-normal tracking-wide text-[#FEF309] sm:text-[1.35rem]">
                            Project Status
                          </dt>
                          <dd className="mt-1.5 font-kalam text-[15.5px] font-bold text-[#C8FF00] sm:text-base">
                            {activeVerifiedProject.status}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Primary Liquid Glass Launch CTA + GitHub Repository */}
                    <div className="flex flex-wrap items-center gap-3 border-t border-white/20 pt-5">
                      <a
                        href={activeVerifiedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-sfx="custom"
                        aria-label={`Open ${activeVerifiedProject.title} live web app in a new tab`}
                        className="group/btn touch-press relative inline-flex min-h-[50px] w-full shrink-0 items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-white/75 bg-[#C8FF00] px-7 py-3 font-kalam text-base font-bold tracking-wider text-[#081C1D] shadow-[0_12px_28px_-6px_rgba(8,28,29,0.72),0_0_24px_-4px_rgba(200,255,0,0.45),inset_0_1.5px_0_rgba(255,255,255,0.8)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.02] hover:border-white hover:brightness-105 hover:shadow-[0_16px_34px_-6px_rgba(8,28,29,0.8),0_0_32px_-2px_rgba(200,255,0,0.65),inset_0_1.5px_0_rgba(255,255,255,0.92)] active:translate-y-0 active:scale-[0.97] whitespace-nowrap sm:w-auto sm:text-[17px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/35 to-transparent"
                        />
                        <ExternalPortalIcon
                          surface="light"
                          className="relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover/btn:scale-110"
                        />
                        <span className="relative z-10 font-bold">
                          {activeVerifiedProject.liveCtaLabel}
                        </span>
                        <ArrowUpRightIcon
                          surface="light"
                          className="relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                        />
                      </a>

                      <a
                        href={activeVerifiedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-sfx="custom"
                        aria-label={`View ${activeVerifiedProject.title} source code on GitHub`}
                        className="touch-press inline-flex min-h-[50px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/40 bg-[#081C1D]/75 px-5 py-3 font-kalam text-[15.5px] font-bold text-[#FFFFFF] transition-all duration-150 ease-out hover:border-[#EC4186] hover:bg-[#EC4186]/20 whitespace-nowrap sm:w-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                      >
                        <GitHubOctoIcon surface="dark" tone="silver" className="h-4.5 w-4.5 shrink-0" />
                        <span>GitHub Repo</span>
                        <ArrowUpRightIcon surface="dark" tone="pink" className="h-4 w-4 shrink-0" />
                      </a>
                    </div>
                  </div>

                  {/* Right Column: Project Features */}
                  <div className="flex h-full min-w-0 flex-col justify-between rounded-2xl border border-white/25 bg-[#081C1D]/62 p-4 shadow-inner sm:p-6 lg:col-span-6 xl:col-span-5">
                    <div>
                      <div className="flex items-baseline justify-between gap-2 border-b border-white/25 pb-3">
                        <h3 className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-[1.75rem]">
                          Project Features
                        </h3>
                        <span className="font-kalam text-sm font-bold text-[#EC4186] tabular-nums">
                          0{activeVerifiedProject.features.length} Modules
                        </span>
                      </div>

                      <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                        {activeVerifiedProject.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/[0.06] px-3.5 py-2.5 font-kalam text-[15px] text-[#FFFFFF] transition-colors duration-200 hover:border-[#EC4186]/55 hover:bg-white/[0.1] sm:text-base"
                          >
                            <CheckVerifiedIcon
                              surface="dark"
                              tone="lime"
                              aria-hidden="true"
                              className="h-4.5 w-4.5 shrink-0"
                            />
                            <span className="min-w-0 break-words">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <p className="mt-4 border-t border-white/20 pt-3 font-kalam text-[13.5px] leading-snug text-[#FFFFFF]/78 sm:text-sm">
                      {activeVerifiedProject.featuresFootnote}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative z-20 flex flex-1 flex-col justify-between gap-6">
                  <div>
                    <p className="font-kalam text-sm font-bold text-[#C8FF00] tabular-nums">
                      03 · Upcoming Builds · In Development
                    </p>
                    <h2 className="mt-3.5 font-road-rage text-[2.6rem] font-normal leading-none tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.4rem]">
                      Coming Soon
                    </h2>
                    <p className="mt-4 max-w-2xl font-kalam text-base leading-relaxed text-[#FFFFFF]/90 sm:text-lg">
                      Currently building additional{' '}
                      <strong className="font-bold text-[#C8FF00]">
                        AI &amp; Data Science
                      </strong>{' '}
                      projects and practical applications alongside continuing further
                      development on Pearl AI.
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-3 border-t border-white/25 pt-5 sm:grid-cols-2 sm:gap-4">
                      <div className="rounded-xl border border-white/25 bg-[#081C1D]/65 p-4">
                        <p className="font-caveat text-xl font-normal tracking-wide text-[#FEF309]">
                          Active Focus
                        </p>
                        <p className="mt-1 font-kalam text-[15px] text-[#FFFFFF]/88 sm:text-base">
                          AI &amp; Data Science practical applications
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#EC4186]/40 bg-[#081C1D]/65 p-4">
                        <p className="font-caveat text-xl font-normal tracking-wide text-[#FEF309]">
                          Ongoing Enhancement
                        </p>
                        <p className="mt-1 font-kalam text-[15px] font-bold text-[#C8FF00] sm:text-base">
                          Pearl AI — Further Development
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-white/25 pt-5">
                    <button
                      type="button"
                      data-sfx="custom"
                      onClick={(e) => handleSelectProject('pearl-ai', e.currentTarget)}
                      className="touch-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/65 bg-[#C8FF00] px-5 py-2.5 font-kalam text-[15px] font-bold text-[#081C1D] shadow-[0_8px_22px_-6px_rgba(8,28,29,0.58)] transition-all hover:brightness-105 whitespace-nowrap sm:text-base cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                    >
                      <span>View 1. Pearl AI</span>
                      <ArrowRightIcon surface="light" className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      data-sfx="custom"
                      onClick={(e) =>
                        handleSelectProject('portfolio-website', e.currentTarget)
                      }
                      className="touch-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-2.5 font-kalam text-[15px] font-bold text-[#FFFFFF] transition-all hover:border-[#EC4186] hover:bg-[#EC4186]/20 whitespace-nowrap sm:text-base cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                    >
                      <span>View 2. Portfolio Website</span>
                      <ArrowRightIcon surface="dark" tone="pink" className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </TiltCard>
          </div>
        </div>

        {/* Bottom Navigation Action Row */}
        <div className="flex flex-col items-stretch justify-between gap-3 border-t border-white/25 pt-4 sm:flex-row sm:flex-wrap sm:items-center">
          <p className="font-caveat text-2xl font-normal tracking-wide text-[#FEF309] sm:text-[1.65rem]">
            Explore My Showcase
          </p>
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              data-sfx="custom"
              onPointerEnter={() => prefetchViewChunk('certifications')}
              onFocus={() => prefetchViewChunk('certifications')}
              onClick={() => onNavigateFeature('certifications')}
              className="touch-press inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/45 bg-white/14 px-5 py-2.5 text-[15px] font-semibold text-[#FFFFFF] backdrop-blur-md transition-colors hover:border-[#C8FF00] hover:bg-[#C8FF00]/18 hover:text-[#C8FF00] whitespace-nowrap sm:w-auto sm:text-base cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <span>My Certifications</span>
              <ArrowRightIcon surface="dark" tone="lime" className="h-4 w-4" />
            </button>
            <button
              type="button"
              data-sfx="custom"
              onPointerEnter={() => prefetchViewChunk('achievements')}
              onFocus={() => prefetchViewChunk('achievements')}
              onClick={() => onNavigateFeature('achievements')}
              className="touch-press inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/45 bg-white/14 px-5 py-2.5 text-[15px] font-semibold text-[#FFFFFF] backdrop-blur-md transition-colors hover:border-[#EC4186] hover:bg-[#EC4186]/25 whitespace-nowrap sm:w-auto sm:text-base cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <span>My Achievements</span>
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
