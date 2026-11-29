import { useEffect, useRef, useState } from 'react';
import { toAvifUrl } from '../lib/assetPreloader';
import { ImageBrokenIcon } from './NextGenIcons';

interface ResilientImageProps {
  src: string;
  avifSrc?: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  width?: number;
  height?: number;
  deferUntilNearViewport?: boolean;
}

export function ResilientImage({
  src,
  avifSrc,
  alt,
  fallbackTitle,
  className = '',
  loading = 'lazy',
  fetchPriority,
  width,
  height,
  deferUntilNearViewport = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);
  const [shouldMountImg, setShouldMountImg] = useState(
    () => !deferUntilNearViewport || loading === 'eager'
  );
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHasError(false);
    setShouldMountImg(!deferUntilNearViewport || loading === 'eager');
  }, [src, deferUntilNearViewport, loading]);

  useEffect(() => {
    if (shouldMountImg) return;
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldMountImg(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldMountImg(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '180px 0px 180px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMountImg]);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#071B1B] via-[#0A2525] to-[#071B1B] p-6 text-center text-[#A0B2B2] ${className}`}
      >
        <ImageBrokenIcon className="mb-2 h-6 w-6 text-[#F05BEA]/80" strokeWidth={1.5} />
        <span className="font-kalam text-sm font-normal text-[#FFFFFF]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  if (!shouldMountImg) {
    return (
      <div
        ref={hostRef}
        role="img"
        aria-label={alt}
        className={`bg-white/5 ${className}`}
      />
    );
  }

  const resolvedAvif = avifSrc ?? toAvifUrl(src);

  if (resolvedAvif) {
    return (
      <picture className="contents">
        <source srcSet={resolvedAvif} type="image/avif" />
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          fetchPriority={fetchPriority}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={className}
        />
      </picture>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
