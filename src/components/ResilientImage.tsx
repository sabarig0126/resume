import { useEffect, useRef, useState } from 'react';
import { toAvifUrl } from '../lib/assetPreloader';
import { ImageBrokenIcon } from './NextGenIcons';

interface ResilientImageProps {
  src: string;
  srcSet?: string;
  avifSrc?: string;
  avifSrcSet?: string;
  sizes?: string;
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
  srcSet,
  avifSrc,
  avifSrcSet,
  sizes,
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
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#081C1D] via-[#081C1D] to-[#EC4186]/22 p-6 text-center text-[#FFFFFF]/88 ${className}`}
      >
        <ImageBrokenIcon surface="dark" tone="silver" className="mb-2.5 h-9 w-9" />
        <span className="font-kalam text-sm font-semibold text-[#FFFFFF]">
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

  const resolvedAvif = avifSrcSet || avifSrc || toAvifUrl(src);

  if (resolvedAvif) {
    return (
      <picture className="contents">
        <source
          srcSet={avifSrcSet ?? resolvedAvif}
          sizes={sizes}
          type="image/avif"
        />
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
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
      srcSet={srcSet}
      sizes={sizes}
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
