import { Suspense, lazy, useState } from 'react';
import { motion } from 'motion/react';
import { Network } from 'lucide-react';
import {
  ArrowRightIcon,
  CheckVerifiedIcon,
  CpuIcon,
  GitHubOctoIcon,
  RocketIcon,
} from '../NextGenIcons';
import { VERIFIED_PROJECTS } from '../../data/projects';
import { prefetchViewChunk } from '../../lib/assetPreloader';
import { triggerCrystalBurst } from '../../lib/glassEffects';
import { soundEffects } from '../../lib/soundEffects';
import { FeatureId } from '../../types/portfolio';
import type { Project3DNodeId } from '../Projects3DNetwork';
import { TiltCard } from '../TiltCard';

const loadProjects3DNetwork = () => import('../Projects3DNetwork');
const LazyProjects3DNetwork = lazy(loadProjects3DNetwork);
let projects3DPrefetched = false;
function prefetchProjects3DNetwork(): void {
  if (projects3DPrefetched) return;
  projects3DPrefetched = true;
  void loadProjects3DNetwork().catch(() => {
    projects3DPrefetched = false;
  });
}

interface ProjectsViewProps {
  onNavigateFeature: (feature: FeatureId) => void;
}

type ProjectsViewMode = 'normal' | '3d';

export function ProjectsView({
  onNavigateFeature,
}: ProjectsViewProps) {
  const [viewMode, setViewMode] = useState<ProjectsViewMode>('normal');
  const [selected3dNode, setSelected3dNode] =
    useState<Project3DNodeId>('pearl-ai');

  const pearlProject =
    VERIFIED_PROJECTS.find((project) => project.id === 'pearl-ai') ??
    VERIFIED_PROJECTS[0];

  const handleSelectProject = (el?: HTMLButtonElement | null) => {
    if (el) {
      triggerCrystalBurst(el, 'sparkle');
    }
    soundEffects.playGlassInteract();
    setSelected3dNode('pearl-ai');
  };

  const handleOpen3DView = (el?: HTMLButtonElement | null) => {
    if (el) {
      triggerCrystalBurst(el, 'sparkle');
    }
    soundEffects.playGlassInteract();
    setSelected3dNode('pearl-ai');
    setViewMode('3d');
  };

  const handleNodeChange3D = (nodeId: Project3DNodeId) => {
    setSelected3dNode(nodeId);
  };

  if (viewMode === '3d') {
    return (
      <section className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
        <Suspense
          fallback={
            <div className="flex h-[calc(100dvh-10rem)] min-h-[380px] w-full flex-col items-center justify-center overflow-hidden bg-[#061617] text-center">
              <Network className="h-8 w-8 text-[#C8FF00]" aria-hidden="true" />
              <p className="mt-3 font-kalam text-base font-semibold text-[#FFFFFF]/90">
                Loading 3D Project Network...
              </p>
            </div>
          }
        >
          <LazyProjects3DNetwork
            initialSelectedNode={selected3dNode}
            onSelectNodeChange={handleNodeChange3D}
            onBackToProjects={() => setViewMode('normal')}
          />
        </Suspense>
      </section>
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-[96%] flex-1 flex-col overflow-x-clip px-3 py-3.5 sm:max-w-[94%] sm:px-5 sm:py-4 lg:max-w-[94%] lg:px-6 lg:py-5 xl:max-w-[min(92%,1540px)]">
      <div className="shrink-0 border-b border-white/25 pb-2.5 sm:pb-3">
        <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
          06 · Projects
        </p>
        <h1 className="mt-0.5 font-road-rage text-[2.15rem] font-normal leading-[1.04] tracking-wide text-[#FF3B30] sm:text-[2.7rem] lg:text-[2.9rem] [text-wrap:balance]">
          Projects &amp; Builds
        </h1>
      </div>

      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
        className="mt-3.5 flex flex-1 flex-col gap-3.5 sm:mt-4 sm:gap-4"
      >
        <div className="grid flex-1 grid-cols-1 gap-3.5 lg:grid-cols-12 lg:items-stretch lg:gap-4">
          {/* Left Project List Sidebar: Pearl AI */}
          <aside
            aria-label="Project list"
            className="glass-surface glass-accent-lime flex min-w-0 flex-col rounded-2xl p-3.5 sm:p-4 lg:col-span-3"
          >
            <div>
              <p className="border-b border-white/20 pb-2 font-caveat text-[1.4rem] font-normal tracking-wide text-[#FEF309]">
                Project List
              </p>

              <div className="mt-2.5 grid grid-cols-1 gap-2">
                <button
                  type="button"
                  data-sfx="custom"
                  aria-pressed={true}
                  onClick={(e) => handleSelectProject(e.currentTarget)}
                  className="touch-press group flex min-h-[48px] w-full items-center justify-between gap-2.5 rounded-xl border border-[#C8FF00] bg-[#C8FF00]/16 px-3.5 py-2.5 text-left text-[#FFFFFF] shadow-[0_0_20px_-6px_rgba(200,255,0,0.42),inset_0_1px_0_rgba(255,255,255,0.4)] transition-all duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  <div className="min-w-0">
                    <span className="block font-kalam text-[16px] font-bold leading-snug tracking-wide text-[#FFFFFF] tabular-nums">
                      {pearlProject.navTitle}
                    </span>
                    <span className="mt-0.5 block font-kalam text-[13px] leading-tight text-[#C8FF00]">
                      {pearlProject.subtitle}
                    </span>
                  </div>
                  <ArrowRightIcon
                    surface="dark"
                    tone="lime"
                    className="h-4 w-4 shrink-0 translate-x-0.5 transition-transform duration-150"
                  />
                </button>
              </div>
            </div>
          </aside>

          {/* Right Project Detail Showcase — Shared Single Panel */}
          <div className="flex min-w-0 flex-col lg:col-span-9">
            <TiltCard
              maxTiltDeg={2.4}
              glowColor="pink"
              scaleOnHover={1.005}
              className="glass-surface-strong glass-interactive glass-accent-pink flex flex-1 flex-col justify-between rounded-2xl p-3.5 sm:p-4 lg:p-5"
            >
              <div className="relative z-20 grid flex-1 grid-cols-1 gap-3.5 lg:grid-cols-12 lg:items-stretch lg:gap-4">
                  {/* Left Column: Title, Description, Technology, Status & Launch Links */}
                  <div className="flex h-full min-w-0 flex-col justify-between gap-3 lg:col-span-12 xl:col-span-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13.5px] font-kalam sm:text-sm">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#C8FF00] tabular-nums">
                          <RocketIcon surface="dark" tone="lime" className="h-4 w-4 shrink-0" />
                          <span>{pearlProject.categoryLabel}</span>
                        </span>
                        <span aria-hidden="true" className="text-white/40">
                          ·
                        </span>
                        <span className="font-semibold text-[#FFFFFF]/82">
                          {pearlProject.platformLabel}
                        </span>
                      </div>

                      <h2 className="mt-2.5 font-road-rage text-[2.4rem] font-normal leading-none tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.25rem]">
                        {pearlProject.title}
                      </h2>

                      <p className="mt-2.5 max-w-2xl font-kalam text-[15.5px] leading-relaxed text-[#FFFFFF]/90 sm:text-[16.5px]">
                        {pearlProject.description}
                      </p>

                      <dl className="mt-3.5 grid grid-cols-1 gap-2.5 border-t border-white/25 pt-3.5 sm:grid-cols-2 sm:gap-3">
                        <div className="flex flex-col justify-between rounded-xl border border-white/25 bg-[#081C1D]/65 p-3 sm:p-3.5">
                          <dt className="flex items-center gap-2 font-caveat text-xl font-normal tracking-wide text-[#FEF309]">
                            <CpuIcon surface="dark" tone="pink" className="h-4.5 w-4.5 shrink-0" />
                            <span>Technology</span>
                          </dt>
                          <dd className="mt-1 font-kalam text-[15px] font-semibold leading-snug text-[#FFFFFF] sm:text-[15.5px]">
                            {pearlProject.technology}
                          </dd>
                        </div>

                        <div className="flex flex-col justify-between rounded-xl border border-[#EC4186]/40 bg-[#081C1D]/65 p-3 sm:p-3.5">
                          <dt className="font-caveat text-xl font-normal tracking-wide text-[#FEF309]">
                            Project Status
                          </dt>
                          <dd className="mt-1 font-kalam text-[15px] font-bold leading-snug text-[#C8FF00] sm:text-[15.5px]">
                            {pearlProject.status}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {(pearlProject.liveUrl || pearlProject.githubUrl) && (
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/20 pt-3 font-kalam text-[14.5px] text-[#FFFFFF]/88 sm:text-[15px]">
                        {pearlProject.liveUrl && (
                          <span className="inline-flex items-center gap-2">
                            <RocketIcon surface="dark" tone="silver" className="h-4 w-4 shrink-0" />
                            <span>Live Demo: {pearlProject.liveCtaLabel ?? pearlProject.title}</span>
                          </span>
                        )}

                        {pearlProject.githubUrl && (
                          <span className="inline-flex items-center gap-2">
                            <GitHubOctoIcon surface="dark" tone="silver" className="h-4 w-4 shrink-0" />
                            <span>GitHub: sabarig0126/PEARL-AI</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Project Features */}
                  <div className="glass-orbit-border flex h-full min-w-0 flex-col justify-between rounded-2xl border border-white/25 bg-[#081C1D]/62 p-3.5 shadow-inner sm:p-4 lg:col-span-12 xl:col-span-7">
                    <div>
                      <div className="flex items-baseline justify-between gap-2 border-b border-white/25 pb-2">
                        <h3 className="font-caveat text-[1.4rem] font-normal tracking-wide text-[#FEF309] sm:text-[1.6rem]">
                          {pearlProject.featuresTitle}
                        </h3>
                        <span className="font-kalam text-sm font-bold text-[#EC4186] tabular-nums">
                          {String(pearlProject.features.length).padStart(2, '0')}{' '}
                          {pearlProject.featuresCountLabel}
                        </span>
                      </div>

                      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
                        {pearlProject.features.map((feature) => (
                          <li
                            key={feature}
                            className={`flex items-start gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-3 py-1.5 font-kalam text-[15px] leading-snug text-[#FFFFFF] transition-colors duration-200 hover:border-[#EC4186]/55 hover:bg-white/[0.1] sm:px-3.5 sm:py-2 sm:text-base ${
                              pearlProject.features.length % 2 === 1
                                ? 'sm:last:col-span-2'
                                : ''
                            }`}
                          >
                            <CheckVerifiedIcon
                              surface="dark"
                              tone="lime"
                              aria-hidden="true"
                              className="mt-[2.5px] h-4.5 w-4.5 shrink-0"
                            />
                            <span className="min-w-0 break-words">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <p className="mt-2.5 border-t border-white/20 pt-2 font-kalam text-[13px] leading-snug text-[#FFFFFF]/78 sm:text-[13.5px]">
                      {pearlProject.featuresFootnote}
                    </p>
                  </div>
                </div>
            </TiltCard>
          </div>
        </div>

        {/* Bottom Navigation Action Row */}
        <div className="flex flex-col items-stretch justify-between gap-2.5 border-t border-white/25 pt-3 sm:flex-row sm:flex-wrap sm:items-center">
          <p className="font-caveat text-[1.4rem] font-normal tracking-wide text-[#FEF309] sm:text-[1.55rem]">
            Explore My Showcase
          </p>
          <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              data-sfx="custom"
              onPointerEnter={prefetchProjects3DNetwork}
              onFocus={prefetchProjects3DNetwork}
              onTouchStart={prefetchProjects3DNetwork}
              onClick={(e) => handleOpen3DView(e.currentTarget)}
              className="touch-press inline-flex min-h-[40px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[#C8FF00]/65 bg-[#C8FF00]/14 px-4.5 py-2 text-[14.5px] font-semibold text-[#C8FF00] backdrop-blur-md transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-[#C8FF00] hover:bg-[#C8FF00]/24 whitespace-nowrap sm:w-auto sm:text-[15px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <Network className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>3D Project Visualization</span>
            </button>
            <button
              type="button"
              data-sfx="custom"
              onPointerEnter={() => prefetchViewChunk('certifications')}
              onFocus={() => prefetchViewChunk('certifications')}
              onClick={() => onNavigateFeature('certifications')}
              className="touch-press inline-flex min-h-[40px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/45 bg-white/14 px-4.5 py-2 text-[14.5px] font-semibold text-[#FFFFFF] backdrop-blur-md transition-colors hover:border-[#C8FF00] hover:bg-[#C8FF00]/18 hover:text-[#C8FF00] whitespace-nowrap sm:w-auto sm:text-[15px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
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
              className="touch-press inline-flex min-h-[40px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/45 bg-white/14 px-4.5 py-2 text-[14.5px] font-semibold text-[#FFFFFF] backdrop-blur-md transition-colors hover:border-[#EC4186] hover:bg-[#EC4186]/25 whitespace-nowrap sm:w-auto sm:text-[15px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
            >
              <span>My Achievements</span>
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
