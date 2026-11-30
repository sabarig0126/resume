import type { ComponentType } from 'react';
import {
  Reference3DIcon,
  type Reference3DIconName,
  type Reference3DIconProps,
} from './Reference3DIcon';

export type NextGenIconProps = Omit<Reference3DIconProps, 'name'>;

export type NextGenIconComponent = ComponentType<NextGenIconProps>;

function create3DIcon(
  iconName: Reference3DIconName,
  defaultSizeClass = 'h-5 w-5'
): NextGenIconComponent {
  function Icon3D({ className, ...props }: NextGenIconProps) {
    return (
      <Reference3DIcon
        name={iconName}
        className={className ?? defaultSizeClass}
        {...props}
      />
    );
  }
  Icon3D.displayName = `Icon3D(${iconName})`;
  return Icon3D;
}

/** 01 · Overview — 3D Charcoal Astrolabe Compass */
export const OverviewIcon = create3DIcon('overview');

/** 02 · Achievements — 3D Charcoal Trophy with Crest */
export const TrophyIcon = create3DIcon('trophy');

/** 03 · Technical Skills — 3D Charcoal Silicon CPU Core */
export const CpuIcon = create3DIcon('cpu');

/** 04 · Certifications — 3D Charcoal Rosette Seal & Ribbons */
export const AwardIcon = create3DIcon('award');

/** 05 · Education — 3D Charcoal Academic Mortarboard */
export const EducationIcon = create3DIcon('education');

/** 06 · Projects — 3D Charcoal Orbital Shuttle */
export const RocketIcon = create3DIcon('rocket');

/** 07 · Resume / Documents — Reference 3D Charcoal Document */
export const FileDossierIcon = create3DIcon('file-text');

/** 08 · Portfolio PDF — 3D Charcoal Isometric Stacked Layers */
export const LayersDeckIcon = create3DIcon('layers-deck');

/** 09 · Contact / Chat Send — 3D Charcoal Paper-Plane Dart */
export const SendVectorIcon = create3DIcon('send');

/** Header Menu Trigger — 3D Charcoal Bars */
export const MenuGridIcon = create3DIcon('menu', 'h-4.5 w-4.5');

/** Close — 3D Charcoal Chamfered Cross */
export const CloseIcon = create3DIcon('close', 'h-4.5 w-4.5');

/** Directional Right Arrow — 3D Charcoal Arrow */
export const ArrowRightIcon = create3DIcon('arrow-right', 'h-4 w-4');

/** Achievement Card Action — 3D Charcoal Launch Arrow */
export const ArrowUpRightIcon = create3DIcon('arrow-up-right', 'h-4.5 w-4.5');

/** Search — 3D Charcoal Optical Loupe */
export const SearchLensIcon = create3DIcon('search', 'h-4 w-4');

/** Verified Check — 3D Charcoal Verification Badge */
export const CheckVerifiedIcon = create3DIcon('check-verified', 'h-4.5 w-4.5');

/** Contact Email — 3D Charcoal Envelope */
export const MailEnvelopeIcon = create3DIcon('mail', 'h-5 w-5');

/** Contact Phone — 3D Charcoal Acoustic Receiver */
export const PhoneSignalIcon = create3DIcon('phone', 'h-5 w-5');

/** Contact LinkedIn — 3D Charcoal Crest */
export const LinkedInModernIcon = create3DIcon('linkedin', 'h-5 w-5');

/** GitHub Mark — 3D Charcoal Octocat Crest */
export const GitHubOctoIcon = create3DIcon('github', 'h-5 w-5');

/** External Portal View — 3D Charcoal Open Viewport */
export const ExternalPortalIcon = create3DIcon('external-portal', 'h-4 w-4');

/** Pagination Chevron Left — 3D Charcoal Chevron */
export const ChevronPrevIcon = create3DIcon('chevron-prev', 'h-4 w-4');

/** Pagination Chevron Right — 3D Charcoal Chevron */
export const ChevronNextIcon = create3DIcon('chevron-next', 'h-4 w-4');

/** Accordion Chevron Down — 3D Charcoal Chevron */
export const ChevronDownIcon = create3DIcon('chevron-down', 'h-4 w-4');

/** Zoom In — 3D Charcoal Magnifying Loupe */
export const ZoomInLensIcon = create3DIcon('zoom-in', 'h-4 w-4');

/** Image Fallback — 3D Charcoal Broken Horizon Frame */
export const ImageBrokenIcon = create3DIcon('image-broken', 'h-6 w-6');

/** Alert Notice — 3D Charcoal Alert Disc */
export const AlertCircleIcon = create3DIcon('alert-circle', 'h-4 w-4');

/** Checkmark — 3D Charcoal Checkmark */
export const CheckMarkIcon = create3DIcon('check', 'h-3.5 w-3.5');

/** Copy — 3D Charcoal Twin Documents */
export const CopyDocsIcon = create3DIcon('copy', 'h-3.5 w-3.5');

/** Refresh / Regenerate — 3D Charcoal Orbit Arrows */
export const RefreshLoopIcon = create3DIcon('refresh', 'h-3.5 w-3.5');

/** Stop Generating — 3D Charcoal Stop Cube */
export const StopBlockIcon = create3DIcon('stop-square', 'h-3.5 w-3.5');

/** Clear / Delete — 3D Charcoal Bin */
export const TrashBinIcon = create3DIcon('trash', 'h-4 w-4');
