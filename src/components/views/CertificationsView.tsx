import { type FormEvent, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckVerifiedIcon,
  ChevronPrevIcon,
  CloseIcon,
  SearchLensIcon,
  ZoomInLensIcon,
} from '../NextGenIcons';
import { CERTIFICATES, type CertificateItem } from '../../data/certificates';
import { PROFILE } from '../../data/projects';
import {
  pickCertificateFullWarmUrl,
  pickCertificateThumbWarmUrl,
  toAvifUrl,
  toCertificateThumbUrl,
  toResponsiveCertificateFullSrcSets,
  toResponsiveThumbSrcSets,
  warmImage,
  warmImageBatch,
} from '../../lib/assetPreloader';
import { triggerCrystalBurst } from '../../lib/glassEffects';
import { soundEffects } from '../../lib/soundEffects';
import { AnimatedCounter } from '../AnimatedCounter';
import { GlassCard } from '../GlassCard';
import { Reference3DIcon } from '../Reference3DIcon';
import { ResilientImage } from '../ResilientImage';
import { TiltCard } from '../TiltCard';

const MAX_FILTER_LENGTH = 80;
const INVALID_FILTER_PATTERN = /[<>{}$`]/;

const PRIORITY_ORGANIZATION_ORDER: readonly string[] = [
  'Infosys Springboard',
  'Simplilearn SkillUP',
  'Tech Mahindra Foundation',
  'MongoDB, Inc.',
  'E-Cell, IIT Bombay',
  'IBM Career Education Program',
  'TEDxSRIT',
  'MathWorks Training Services',
  'NPTEL – IIT Madras',
  'CraffixWeb Technologies',
];

interface OrganizationLogoAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
  bgClassName?: string;
}

const ORGANIZATION_LOGOS: Record<string, OrganizationLogoAsset> = {
  'infosys springboard': {
    src: '/assets/organizations/infosys-springboard.webp',
    width: 560,
    height: 280,
    alt: 'Infosys Springboard official logo',
  },
  'simplilearn skillup': {
    src: '/assets/organizations/simplilearn-skillup.webp',
    width: 560,
    height: 280,
    alt: 'Simplilearn SkillUP official logo',
  },
  'tech mahindra foundation': {
    src: '/assets/organizations/tech-mahindra-foundation.webp',
    width: 480,
    height: 240,
    alt: 'Tech Mahindra Foundation official logo',
  },
  'mongodb, inc.': {
    src: '/assets/organizations/mongodb.webp',
    width: 560,
    height: 280,
    alt: 'MongoDB, Inc. official logo',
    bgClassName: 'bg-[#3C674F]',
  },
  'e-cell, iit bombay': {
    src: '/assets/organizations/ecell-iit-bombay.webp',
    width: 480,
    height: 240,
    alt: 'E-Cell, IIT Bombay official logo',
  },
  'ibm career education program': {
    src: '/assets/organizations/ibm-career-education.webp',
    width: 520,
    height: 260,
    alt: 'IBM Career Education Program official logo',
  },
  tedxsrit: {
    src: '/assets/organizations/tedx-srit.webp',
    width: 560,
    height: 280,
    alt: 'TEDxSRIT official logo',
  },
  'mathworks training services': {
    src: '/assets/organizations/mathworks.webp',
    width: 820,
    height: 280,
    alt: 'MathWorks Training Services official logo',
  },
  'nptel – iit madras': {
    src: '/assets/organizations/nptel-iit-madras.webp',
    width: 560,
    height: 280,
    alt: 'NPTEL – IIT Madras official logo',
  },
  'craffixweb technologies': {
    src: '/assets/organizations/craffixweb-technologies.webp',
    width: 560,
    height: 280,
    alt: 'CraffixWeb Technologies official logo',
  },
};

function getOrganizationInitials(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'ORG';
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

interface OrganizationGroup {
  name: string;
  certificates: CertificateItem[];
}

function normalizeOrganizationName(issuer: string): string {
  return issuer.replace(/\s*\|\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildOrganizationGroups(certificates: readonly CertificateItem[]): OrganizationGroup[] {
  const grouped = new Map<string, CertificateItem[]>();

  for (const cert of certificates) {
    const orgName = normalizeOrganizationName(cert.issuer || cert.issuerShort);
    const existing = grouped.get(orgName);
    if (existing) {
      existing.push(cert);
    } else {
      grouped.set(orgName, [cert]);
    }
  }

  const orderIndex = new Map<string, number>(
    PRIORITY_ORGANIZATION_ORDER.map((name, idx) => [name.toLowerCase(), idx])
  );

  return Array.from(grouped.entries())
    .sort(([nameA], [nameB]) => {
      const rankA = orderIndex.get(nameA.toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
      const rankB = orderIndex.get(nameB.toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
      if (rankA !== rankB) return rankA - rankB;
      return nameA.localeCompare(nameB);
    })
    .map(([name, orgCertificates]) => ({
      name,
      certificates: orgCertificates,
    }));
}

interface OrganizationCardProps {
  group: OrganizationGroup;
  orderNumber: string;
  matchingCount?: number;
  eager: boolean;
  highPriority?: boolean;
  isAccentLime: boolean;
  onSelect: (orgName: string) => void;
}

const OrganizationCard = memo(function OrganizationCard({
  group,
  orderNumber,
  matchingCount,
  eager,
  highPriority = false,
  isAccentLime,
  onSelect,
}: OrganizationCardProps) {
  const totalCount = group.certificates.length;
  const logoAsset = ORGANIZATION_LOGOS[group.name.toLowerCase()];
  const countLabel =
    matchingCount !== undefined && matchingCount !== totalCount
      ? `${matchingCount} of ${totalCount} matching`
      : `${totalCount} ${totalCount === 1 ? 'Certificate' : 'Certificates'}`;

  const handleWarmOrgCertificates = useCallback(() => {
    warmImageBatch(
      group.certificates.slice(0, 3).map((cert) => pickCertificateThumbWarmUrl(cert.imageUrl)),
      { priority: 'low' }
    );
  }, [group.certificates]);

  return (
    <TiltCard
      maxTiltDeg={2.4}
      glowColor={isAccentLime ? 'lime' : 'pink'}
      scaleOnHover={1.008}
      className={`cert-grid-card glass-surface glass-interactive flex flex-col rounded-2xl ${
        eager ? '' : 'below-fold-defer'
      }`}
    >
      <button
        type="button"
        onPointerEnter={handleWarmOrgCertificates}
        onPointerDown={handleWarmOrgCertificates}
        onFocus={handleWarmOrgCertificates}
        onClick={() => onSelect(group.name)}
        className="group touch-press flex h-full w-full flex-col rounded-2xl p-3.5 text-left sm:p-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
      >
        <div
          className={`relative flex aspect-[14/10] w-full items-center justify-center overflow-hidden rounded-xl border border-white/35 p-4 shadow-inner sm:p-5 ${
            logoAsset
              ? logoAsset.bgClassName ?? 'bg-white'
              : 'bg-gradient-to-br from-[#081C1D] to-[#EC4186]/24'
          }`}
        >
          {logoAsset ? (
            <picture className="contents">
              {toAvifUrl(logoAsset.src) && (
                <source srcSet={toAvifUrl(logoAsset.src)} type="image/avif" />
              )}
              <img
                src={logoAsset.src}
                alt={logoAsset.alt}
                width={logoAsset.width}
                height={logoAsset.height}
                loading={eager ? 'eager' : 'lazy'}
                fetchPriority={highPriority ? 'high' : eager ? undefined : 'low'}
                decoding="async"
                className="max-h-full max-w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            </picture>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EC4186]/55 bg-[#FF3B30]/16 font-road-rage text-2xl font-normal tracking-wider text-[#FF3B30]">
                {getOrganizationInitials(group.name)}
              </div>
              <span className="font-kalam text-sm text-[#FFFFFF]/88">{group.name}</span>
            </div>
          )}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center rounded-md border border-white/45 bg-[#081C1D]/94 px-2.5 py-1 font-kalam text-xs font-bold text-[#C8FF00] tabular-nums shadow-[0_4px_14px_rgba(8,28,29,0.5)] sm:text-[13px]"
          >
            {countLabel}
          </span>
        </div>

        <div className="mt-3.5 flex flex-1 flex-col justify-between gap-2.5 px-1 pb-0.5">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-kalam text-sm font-bold text-[#EC4186] tabular-nums">
                Organization {orderNumber}
              </span>
              <span className="font-kalam text-[13px] text-[#FFFFFF]/82 tabular-nums sm:text-sm">
                {totalCount} {totalCount === 1 ? 'Credential' : 'Credentials'}
              </span>
            </div>
            <h2 className="mt-1 font-caveat text-2xl leading-snug font-normal tracking-wide text-[#FEF309] transition-colors group-hover:text-white sm:text-[1.65rem]">
              {group.name}
            </h2>
          </div>
        </div>
      </button>
    </TiltCard>
  );
});

interface CertificateCardProps {
  cert: CertificateItem;
  eager: boolean;
  highPriority: boolean;
  onSelect: (cert: CertificateItem) => void;
}

const CertificateCard = memo(function CertificateCard({
  cert,
  eager,
  highPriority,
  onSelect,
}: CertificateCardProps) {
  const thumbWebp = toCertificateThumbUrl(cert.imageUrl);
  const thumbAvif = toAvifUrl(thumbWebp);
  const { avifSrcSet, webpSrcSet } = toResponsiveThumbSrcSets(cert.imageUrl);

  const handleWarmCertificate = useCallback(() => {
    warmImage(pickCertificateFullWarmUrl(cert.imageUrl), { decode: true, priority: 'high' });
  }, [cert.imageUrl]);

  return (
    <TiltCard
      maxTiltDeg={2.4}
      glowColor="pink"
      scaleOnHover={1.008}
      className={`cert-grid-card glass-surface glass-interactive flex flex-col rounded-2xl ${
        eager ? '' : 'below-fold-defer'
      }`}
    >
      <button
        type="button"
        data-sfx="custom"
        onPointerEnter={handleWarmCertificate}
        onPointerDown={handleWarmCertificate}
        onFocus={handleWarmCertificate}
        onClick={() => onSelect(cert)}
        className="group touch-press flex h-full w-full flex-col rounded-2xl p-3.5 text-left sm:p-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
      >
        <div className="relative aspect-[14/10] w-full overflow-hidden rounded-xl border border-white/35 bg-white p-1.5 shadow-inner">
          <ResilientImage
            src={thumbWebp}
            srcSet={webpSrcSet}
            avifSrc={thumbAvif}
            avifSrcSet={avifSrcSet}
            sizes="(max-width: 767px) calc(100vw - 3.5rem), (max-width: 1279px) calc(50vw - 4rem), 430px"
            alt={cert.alt}
            fallbackTitle={cert.title}
            width={640}
            height={452}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={highPriority ? 'high' : 'low'}
            deferUntilNearViewport={!eager}
            className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex h-7 w-7 items-center justify-center opacity-80 transition-opacity duration-200 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100"
          >
            <ZoomInLensIcon surface="light" className="h-4.5 w-4.5" />
          </span>
        </div>

        <div className="mt-3.5 flex flex-1 flex-col justify-between gap-2.5 px-1 pb-0.5">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-kalam text-sm font-bold text-[#EC4186] tabular-nums">
                {cert.number}
              </span>
              {cert.issuedDate && (
                <span className="font-kalam text-[13px] text-[#FFFFFF]/82 tabular-nums sm:text-sm">
                  {cert.issuedDate}
                </span>
              )}
            </div>
            <h2 className="mt-1 font-caveat text-[1.5rem] leading-snug font-normal tracking-wide text-[#FEF309] transition-colors group-hover:text-white sm:text-[1.6rem]">
              {cert.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 border-t border-white/25 pt-2.5">
            <CheckVerifiedIcon
              surface="dark"
              tone="lime"
              aria-hidden="true"
              className="h-4.5 w-4.5 shrink-0"
            />
            <span className="font-kalam text-[13.5px] text-[#FFFFFF]/88 sm:text-sm">
              {cert.issuer}
            </span>
          </div>
        </div>
      </button>
    </TiltCard>
  );
});

export function CertificationsView() {
  const [courseQuery, setCourseQuery] = useState('');
  const [filterError, setFilterError] = useState<string | null>(null);
  const [selectedOrgName, setSelectedOrgName] = useState<string | null>(null);
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const closeCertButtonRef = useRef<HTMLButtonElement | null>(null);
  const certDialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const organizationGroups = useMemo(
    () => buildOrganizationGroups(CERTIFICATES),
    []
  );

  const selectedOrgGroup = useMemo(() => {
    if (!selectedOrgName) return null;
    return organizationGroups.find((group) => group.name === selectedOrgName) ?? null;
  }, [organizationGroups, selectedOrgName]);

  const normalizedQuery = courseQuery.trim().toLowerCase();

  const matchesQuery = useCallback(
    (cert: CertificateItem) => {
      if (!normalizedQuery) return true;
      const normalizedOrg = normalizeOrganizationName(cert.issuer || cert.issuerShort);
      return (
        cert.title.toLowerCase().includes(normalizedQuery) ||
        cert.issuer.toLowerCase().includes(normalizedQuery) ||
        cert.issuerShort.toLowerCase().includes(normalizedQuery) ||
        normalizedOrg.toLowerCase().includes(normalizedQuery) ||
        (cert.issuedDate?.toLowerCase().includes(normalizedQuery) ?? false) ||
        (cert.certificateCode?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    },
    [normalizedQuery]
  );

  const filteredOrganizationEntries = useMemo(() => {
    return organizationGroups
      .map((group, originalIndex) => {
        const matchingCertificates = normalizedQuery
          ? group.certificates.filter(matchesQuery)
          : group.certificates;
        return {
          group,
          originalIndex,
          matchingCertificates,
        };
      })
      .filter((entry) => entry.matchingCertificates.length > 0);
  }, [organizationGroups, normalizedQuery, matchesQuery]);

  const activeCertificates = useMemo(() => {
    if (selectedOrgGroup) {
      return normalizedQuery
        ? selectedOrgGroup.certificates.filter(matchesQuery)
        : selectedOrgGroup.certificates;
    }
    if (normalizedQuery) {
      return filteredOrganizationEntries.flatMap((entry) => entry.matchingCertificates);
    }
    return CERTIFICATES;
  }, [selectedOrgGroup, normalizedQuery, matchesQuery, filteredOrganizationEntries]);

  const handleCloseCert = useCallback((burstOrigin?: Element | null) => {
    soundEffects.playModalClose();
    const origin = burstOrigin ?? closeCertButtonRef.current;
    if (origin) {
      triggerCrystalBurst(origin, 'dissolve');
    }
    setSelectedCert(null);
  }, []);

  useEffect(() => {
    if (!selectedCert) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.setAttribute('aria-hidden', 'true');
      rootEl.inert = true;
    }

    const focusTimer = window.requestAnimationFrame(() => {
      closeCertButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleCloseCert(closeCertButtonRef.current);
        return;
      }

      if (e.key === 'Tab' && certDialogRef.current) {
        const focusables = Array.from(
          certDialogRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [href], input:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el === closeCertButtonRef.current);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !certDialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !certDialogRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown, true);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      if (rootEl) {
        rootEl.removeAttribute('aria-hidden');
        rootEl.inert = false;
      }
      previousFocusRef.current?.focus?.();
    };
  }, [selectedCert, handleCloseCert]);

  useEffect(() => {
    const isModalOpen = Boolean(selectedCert);
    window.dispatchEvent(
      new CustomEvent('portfolio:overlay-blur', {
        detail: { source: 'cert-lightbox', active: isModalOpen },
      })
    );
    return () => {
      if (isModalOpen) {
        window.dispatchEvent(
          new CustomEvent('portfolio:overlay-blur', {
            detail: { source: 'cert-lightbox', active: false },
          })
        );
      }
    };
  }, [selectedCert]);

  const handleSelectOrg = useCallback((orgName: string) => {
    setSelectedOrgName(orgName);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleBackToOrganizations = useCallback(() => {
    setSelectedOrgName(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleSelectCert = useCallback((cert: CertificateItem) => {
    soundEffects.playModalOpen();
    setSelectedCert(cert);
  }, []);

  const handleQueryChange = (rawValue: string) => {
    if (rawValue.length > MAX_FILTER_LENGTH) {
      setFilterError(`Filter query must be ${MAX_FILTER_LENGTH} characters or fewer.`);
      setCourseQuery(rawValue.slice(0, MAX_FILTER_LENGTH));
      return;
    }
    if (INVALID_FILTER_PATTERN.test(rawValue)) {
      setFilterError('Use letters, numbers, or basic punctuation only.');
    } else {
      setFilterError(null);
    }
    setCourseQuery(rawValue);
  };

  const handleFilterSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = courseQuery.trim();
    if (!trimmed) {
      setFilterError(null);
      return;
    }
    if (INVALID_FILTER_PATTERN.test(trimmed)) {
      setFilterError('Special brackets or script symbols are not allowed in filters.');
      return;
    }
    setFilterError(null);
  };

  return (
    <section className="mx-auto flex w-full max-w-[96%] flex-1 flex-col overflow-x-clip px-3 py-5 sm:max-w-[94%] sm:px-5 sm:py-7 lg:max-w-[90%] lg:px-6 lg:py-8 xl:max-w-[min(88%,1520px)]">
      <div className="flex shrink-0 flex-col gap-4 border-b border-white/25 pb-4 sm:gap-5 sm:pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="font-kalam text-sm text-[#C8FF00] tabular-nums sm:text-[15px]">
            04 · Certifications &amp; Technical Courses
          </p>
          <h1 className="mt-1.5 font-road-rage text-[2.4rem] font-normal leading-[1.06] tracking-wide text-[#FF3B30] sm:text-5xl lg:text-[3.4rem]">
            <AnimatedCounter value={CERTIFICATES.length} /> Certificates ·{' '}
            <AnimatedCounter value={organizationGroups.length} /> Organizations
          </h1>
          <p className="mt-2 font-kalam text-sm text-[#FFFFFF]/88 sm:text-[15.5px]">
            {selectedOrgGroup
              ? `${selectedOrgGroup.name} · Select a certificate to view details`
              : 'Select an organization to browse certificates'}
          </p>
        </div>

        <form
          onSubmit={handleFilterSubmit}
          noValidate
          className="flex flex-col items-start gap-1.5 sm:items-end"
        >
          <div className="relative w-full sm:w-80">
            <SearchLensIcon
              surface="dark"
              tone="silver"
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2"
            />
            <input
              type="search"
              value={courseQuery}
              onChange={(e) => handleQueryChange(e.target.value)}
              maxLength={MAX_FILTER_LENGTH + 1}
              placeholder="Filter by Python, MongoDB, MATLAB, IBM..."
              aria-label="Search certificates by title or organization"
              aria-invalid={filterError ? true : undefined}
              aria-describedby={filterError ? 'cert-filter-error' : undefined}
              className="min-h-[44px] w-full rounded-xl border border-white/40 bg-[#081C1D]/75 pl-9 pr-9 text-base text-[#FFFFFF] placeholder:text-sm placeholder:text-[#FFFFFF]/65 backdrop-blur-md focus:border-[#C8FF00] focus:outline-none focus:ring-2 focus:ring-[#C8FF00]/35 sm:h-11 sm:min-h-0 sm:pr-8 sm:text-sm [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
            />
            {courseQuery && (
              <button
                type="button"
                aria-label="Clear certificate filter"
                onClick={() => {
                  setCourseQuery('');
                  setFilterError(null);
                }}
                className="touch-press absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 transition-transform duration-150 hover:scale-110 sm:right-2.5 sm:p-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00]"
              >
                <CloseIcon surface="dark" tone="silver" className="h-4 w-4" />
              </button>
            )}
          </div>
          {filterError && (
            <p
              id="cert-filter-error"
              role="alert"
              className="font-kalam text-sm text-[#C8FF00]"
            >
              {filterError}
            </p>
          )}
        </form>
      </div>

      {selectedOrgGroup ? (
        <motion.div
          key={`org-${selectedOrgGroup.name}`}
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 flex flex-1 flex-col sm:mt-8"
        >
          <div className="glass-orbit-border flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/30 bg-white/12 px-4 py-3.5 backdrop-blur-md sm:px-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleBackToOrganizations}
                className="touch-press inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/40 bg-white/18 px-3.5 py-2 font-kalam text-sm font-bold text-[#FFFFFF] transition-colors hover:border-[#C8FF00] hover:bg-[#C8FF00]/20 hover:text-[#C8FF00] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
              >
                <ChevronPrevIcon surface="dark" tone="silver" className="h-4.5 w-4.5" aria-hidden="true" />
                <span>All Organizations</span>
              </button>

              <div className="min-w-0">
                <h2 className="font-caveat text-[1.65rem] leading-tight font-normal tracking-wide text-[#FEF309] sm:text-[1.9rem]">
                  {selectedOrgGroup.name}
                </h2>
              </div>
            </div>

            <span className="font-kalam text-sm font-bold text-[#C8FF00] tabular-nums">
              {activeCertificates.length}{' '}
              {activeCertificates.length === 1 ? 'Certificate' : 'Certificates'}
              {normalizedQuery ? ' matching filter' : ''}
            </span>
          </div>

          {activeCertificates.length === 0 ? (
            <GlassCard
              accent="pink"
              className="mt-6 flex flex-1 flex-col items-center justify-center rounded-2xl px-6 py-16 text-center"
            >
              <p className="font-caveat text-3xl font-normal text-[#FEF309]">
                No matching certificates in {selectedOrgGroup.name}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCourseQuery('');
                    setFilterError(null);
                  }}
                  className="touch-press inline-flex min-h-[44px] items-center rounded-xl border border-white/65 bg-[#C8FF00] px-5 py-2.5 text-sm font-bold text-[#081C1D] shadow-[0_8px_20px_-6px_rgba(8,28,29,0.55)] hover:brightness-105 cursor-pointer"
                >
                  Clear Filter
                </button>
                <button
                  type="button"
                  onClick={handleBackToOrganizations}
                  className="touch-press inline-flex min-h-[44px] items-center rounded-xl border border-white/40 bg-white/18 px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:border-[#EC4186] hover:bg-[#EC4186]/25 cursor-pointer"
                >
                  Back to All Organizations
                </button>
              </div>
            </GlassCard>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
              {activeCertificates.map((cert, idx) => (
                <CertificateCard
                  key={cert.id}
                  cert={cert}
                  eager={idx < 3}
                  highPriority={idx < 3}
                  onSelect={handleSelectCert}
                />
              ))}
            </div>
          )}
        </motion.div>
      ) : filteredOrganizationEntries.length === 0 ? (
        <GlassCard
          accent="pink"
          className="mt-8 flex flex-1 flex-col items-center justify-center rounded-2xl px-6 py-16 text-center"
        >
          <p className="font-caveat text-3xl font-normal text-[#FEF309]">
            No matching certificates found
          </p>
          <button
            type="button"
            onClick={() => {
              setCourseQuery('');
              setFilterError(null);
            }}
            className="touch-press mt-5 inline-flex min-h-[44px] items-center rounded-xl border border-white/65 bg-[#C8FF00] px-5 py-2.5 text-sm font-bold text-[#081C1D] shadow-[0_8px_20px_-6px_rgba(8,28,29,0.55)] hover:brightness-105 cursor-pointer"
          >
            Reset Filter — Show All {organizationGroups.length} Organizations
          </button>
        </GlassCard>
      ) : (
        <motion.div
          key="org-overview"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.09, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 flex flex-1 flex-col sm:mt-8"
        >
          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredOrganizationEntries.map(
              ({ group, originalIndex, matchingCertificates }, idx) => (
                <OrganizationCard
                  key={group.name}
                  group={group}
                  orderNumber={String(originalIndex + 1).padStart(2, '0')}
                  matchingCount={
                    normalizedQuery ? matchingCertificates.length : undefined
                  }
                  eager={idx < 3}
                  highPriority={idx === 0}
                  isAccentLime={idx % 2 === 1}
                  onSelect={handleSelectOrg}
                />
              )
            )}
          </div>

          {normalizedQuery && (
            <div className="mt-8 border-t border-white/25 pt-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-caveat text-[1.7rem] font-normal tracking-wide text-[#FEF309] sm:text-[2rem]">
                  Matching Certificates
                </h2>
                <span className="font-kalam text-sm font-bold text-[#EC4186] tabular-nums">
                  {activeCertificates.length}{' '}
                  {activeCertificates.length === 1 ? 'Certificate' : 'Certificates'}
                </span>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
                {activeCertificates.map((cert, idx) => (
                  <CertificateCard
                    key={cert.id}
                    cert={cert}
                    eager={idx < 3}
                    highPriority={idx < 3}
                    onSelect={handleSelectCert}
                  />
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedCert && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCert.title} — ${selectedCert.issuer}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.09 }}
            onClick={() => handleCloseCert(closeCertButtonRef.current)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#081C1D]/72 p-3 backdrop-blur-xl sm:p-6"
          >
            <motion.div
              ref={certDialogRef}
              initial={{ opacity: 0, scale: 0.97, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 4 }}
              transition={{ duration: 0.1, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-surface-strong glass-accent-pink relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-y-auto rounded-2xl p-3.5 sm:p-6"
            >
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/25 pb-3 sm:gap-4 sm:pb-3.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-kalam text-sm font-bold text-[#EC4186] tabular-nums">
                      Certificate {selectedCert.number}
                    </span>
                    {selectedCert.issuedDate && (
                      <span className="font-kalam text-sm text-[#FFFFFF]/85 tabular-nums">
                        · {selectedCert.issuedDate}
                      </span>
                    )}
                    {selectedCert.certificateCode && (
                      <span className="font-kalam text-sm text-[#C8FF00] tabular-nums">
                        · Code: {selectedCert.certificateCode}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 font-caveat text-2xl leading-tight font-normal tracking-wide text-[#FEF309] sm:text-3xl">
                    {selectedCert.title}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-2 font-kalam text-sm text-[#FFFFFF]/88 sm:text-[15.5px]">
                    <Reference3DIcon name="shield" surface="dark" tone="silver" className="h-5 w-5 shrink-0" />
                    <span>{selectedCert.issuer}</span>
                  </p>
                </div>

                <button
                  ref={closeCertButtonRef}
                  type="button"
                  data-sfx="custom"
                  onClick={(e) => handleCloseCert(e.currentTarget)}
                  aria-label="Close certificate preview"
                  className="touch-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-transform duration-150 hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
                >
                  <CloseIcon surface="dark" tone="silver" className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-3 flex min-h-0 flex-1 items-center justify-center rounded-xl border border-white/35 bg-white p-1.5 sm:mt-4 sm:p-3">
                {(() => {
                  const fullSrcSets = toResponsiveCertificateFullSrcSets(selectedCert.imageUrl);
                  const avifFallback = toAvifUrl(selectedCert.imageUrl);
                  return (
                    <picture className="contents">
                      {(fullSrcSets.avifSrcSet || avifFallback) && (
                        <source
                          srcSet={fullSrcSets.avifSrcSet ?? avifFallback}
                          sizes="(max-width: 768px) 94vw, 860px"
                          type="image/avif"
                        />
                      )}
                      <img
                        src={selectedCert.imageUrl}
                        srcSet={fullSrcSets.webpSrcSet}
                        sizes="(max-width: 768px) 94vw, 860px"
                        alt={selectedCert.alt}
                        width={1400}
                        height={990}
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                        className="block h-auto max-h-[calc(92dvh-12rem)] w-auto max-w-full object-contain sm:max-h-[calc(92dvh-13.5rem)]"
                      />
                    </picture>
                  );
                })()}
              </div>
            </motion.div>
          </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
