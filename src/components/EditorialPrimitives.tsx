import React from 'react';
import type { MediaAsset } from '../config/media';
import { Link } from '../lib/router';

export function FigureCaption({
  figure,
  label,
  tone = 'light',
  className = '',
}: {
  figure: string;
  label: string;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span
        className={`inline-block h-[2px] w-8 shrink-0 ${
          tone === 'dark' ? 'bg-gradient-to-r from-[#3b82f6] to-[#7ab3ff]' : 'bg-[var(--primary)]'
        }`}
        aria-hidden="true"
      />
      <span className={tone === 'dark' ? 'figure-label-dark' : 'figure-label'}>
        {figure} · {label}
      </span>
    </div>
  );
}

export function Breadcrumbs({
  items,
  tone = 'light',
}: {
  items: readonly { label: string; path: string }[];
  tone?: 'light' | 'dark';
}) {
  if (items.length <= 1) return null;
  const isDark = tone === 'dark';
  return (
    <nav aria-label="Breadcrumb" className="mb-6 no-print">
      <ol
        className={`flex flex-wrap items-center gap-2 text-sm ${
          isDark ? 'hero-crumbs' : 'text-[var(--secondary)]'
        }`}
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-2">
              {idx > 0 && (
                <span aria-hidden="true" className={isDark ? 'text-[#6c8bb3]' : 'text-[#8FA0B5]'}>
                  /
                </span>
              )}
              {isLast ? (
                <span aria-current="page" className={`font-medium ${isDark ? 'text-white' : 'text-[var(--text)]'}`}>
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.path}
                  className={`inline-flex items-center min-h-[32px] underline underline-offset-2 ${
                    isDark ? 'hover:text-[#9ec5ff]' : 'hover:text-[var(--primary-text)]'
                  }`}
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function SectionRule({
  id,
  className = '',
  children,
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={`reg-rule py-9 sm:py-12 md:py-16 lg:py-20 ${className}`}>
      {children}
    </section>
  );
}

export function DarkSectionRule({
  id,
  className = '',
  children,
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={`on-dark reg-rule-dark py-10 sm:py-14 md:py-20 lg:py-24 ${className}`}>
      {children}
    </section>
  );
}

export type MediaFrameMode = 'editorial' | 'branded-device' | 'portrait' | 'screenshot' | 'banner';

export function FramedMedia({
  media,
  mode = 'editorial',
  className = '',
  imgClassName = '',
  caption,
  loading = 'lazy',
  fetchPriority,
  aspectClass,
}: {
  media: MediaAsset;
  mode?: MediaFrameMode;
  className?: string;
  imgClassName?: string;
  caption?: React.ReactNode;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  aspectClass?: string;
}) {
  const frameClass =
    aspectClass ??
    (mode === 'portrait'
      ? 'aspect-[4/5]'
      : mode === 'banner'
        ? 'aspect-[16/9]'
        : mode === 'screenshot'
          ? 'aspect-[16/10]'
          : mode === 'branded-device'
            ? ''
            : 'aspect-[3/2]');

  const fitClass =
    mode === 'branded-device'
      ? 'w-full h-auto object-contain'
      : mode === 'screenshot'
        ? 'w-full h-full object-cover object-top'
        : `w-full h-full object-cover ${media.objectPosition ?? 'object-center'}`;

  return (
    <figure className={`overflow-hidden rounded-xl bg-[var(--card-surface)] ${className}`}>
      <div
        className={`relative w-full overflow-hidden ${frameClass}`}
        style={{ backgroundColor: media.fallbackBg }}
      >
        <img
          src={media.src}
          srcSet={media.srcSet}
          sizes={media.sizes}
          width={media.width}
          height={media.height}
          alt={media.alt}
          loading={loading}
          fetchPriority={fetchPriority}
          decoding={loading === 'eager' ? 'sync' : 'async'}
          referrerPolicy="no-referrer"
          className={`${fitClass} ${imgClassName}`}
        />
      </div>
      {(caption ?? media.note) && (
        <figcaption className="pt-2.5 text-[11.5px] leading-relaxed text-[var(--secondary)]">
          {caption ?? media.note}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * High-contrast obsidian/navy interior page hero with optional atmospheric
 * photography and electric-blue hairline registration edge.
 */
export function DarkPageHero({
  breadcrumbs,
  figure,
  label,
  title,
  description,
  media,
  mediaMode = 'editorial',
  aside,
  actions,
  footnote,
  maxWidthClass = 'max-w-3xl',
  compact = false,
  children,
}: {
  breadcrumbs?: readonly { label: string; path: string }[];
  figure: string;
  label: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  media?: MediaAsset;
  mediaMode?: MediaFrameMode;
  aside?: React.ReactNode;
  actions?: React.ReactNode;
  footnote?: React.ReactNode;
  maxWidthClass?: string;
  compact?: boolean;
  children?: React.ReactNode;
}) {
  const [heroImgFailed, setHeroImgFailed] = React.useState(false);

  React.useEffect(() => {
    setHeroImgFailed(false);
  }, [media?.src]);

  const photoHeightClass =
    mediaMode === 'portrait'
      ? 'aspect-[4/5] max-h-[460px] mx-auto w-full max-w-[380px] object-cover'
      : mediaMode === 'branded-device'
        ? 'w-full h-auto object-contain'
        : 'w-full aspect-[16/10] sm:aspect-[16/10] lg:h-[380px] lg:aspect-auto object-cover';

  return (
    <section className="on-dark relative overflow-hidden bg-[var(--obsidian)] text-white border-b border-[var(--ink-border)]">
      {media && !heroImgFailed && (
        <>
          <img
            src={media.src}
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${media.objectPosition ?? 'object-center'} opacity-58`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, color-mix(in srgb, var(--obsidian) 94%, transparent) 0%, color-mix(in srgb, var(--ink) 74%, transparent) 58%, color-mix(in srgb, var(--obsidian) 36%, transparent) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(0deg, color-mix(in srgb, var(--obsidian) 95%, transparent) 0%, transparent 50%, color-mix(in srgb, var(--obsidian) 36%, transparent) 100%)',
            }}
          />
        </>
      )}
      {!media && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid-texture-dark opacity-70"
        />
      )}
      {/* Precision blue top highlight line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#3b82f6]/55 to-transparent"
      />

      <div
        className={`container-fyter relative z-10 ${
          compact ? 'pt-8 pb-10 md:pt-14 md:pb-16' : 'pt-9 pb-12 md:pt-16 md:pb-22'
        }`}
      >
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} tone="dark" />}

        {aside ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8 space-y-5">
              <FigureCaption figure={figure} label={label} tone="dark" />
              <h1 className="page-display text-white [text-wrap:balance]">{title}</h1>
              {description && (
                <p className="text-[1.125rem] md:text-[1.1875rem] leading-[1.58] text-[#cddbf0] max-w-[65ch]">
                  {description}
                </p>
              )}
              {actions && <div className="hero-actions flex flex-wrap items-center gap-3 pt-2">{actions}</div>}
              {footnote && <div className="pt-2">{footnote}</div>}
              {children}
            </div>
            <div className="lg:col-span-4">{aside}</div>
          </div>
        ) : media && !heroImgFailed ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7 space-y-5">
              <FigureCaption figure={figure} label={label} tone="dark" />
              <h1 className="page-display text-white [text-wrap:balance]">{title}</h1>
              {description && (
                <p className="text-[1.125rem] md:text-[1.1875rem] leading-[1.58] text-[#cddbf0] max-w-[58ch]">
                  {description}
                </p>
              )}
              {actions && <div className="hero-actions flex flex-wrap items-center gap-3 pt-2">{actions}</div>}
              {footnote && <div className="pt-2">{footnote}</div>}
              {children}
            </div>
            <figure className="civic-hero-photo lg:col-span-5 overflow-hidden rounded-2xl bg-[#071426] shadow-[0_22px_50px_-28px_rgba(8,29,60,0.42)]">
              <img
                src={media.src}
                width={media.width}
                height={media.height}
                alt={media.alt}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                className={`${photoHeightClass} ${media.objectPosition ?? 'object-center'}`}
              />
              {media.note && (
                <figcaption className="px-4 py-2.5 text-[11.5px] leading-relaxed text-[#394d67] bg-[#f8fbff] border-t border-[#e4ecf7]">
                  {media.note}
                </figcaption>
              )}
            </figure>
          </div>
        ) : (
          <div className={`${maxWidthClass} space-y-5`}>
            <FigureCaption figure={figure} label={label} tone="dark" />
            <h1 className="page-display text-white [text-wrap:balance]">{title}</h1>
            {description && (
              <p className="text-[1.125rem] md:text-[1.1875rem] leading-[1.58] text-[#cddbf0]">
                {description}
              </p>
            )}
            {actions && <div className="hero-actions flex flex-wrap items-center gap-3 pt-2">{actions}</div>}
            {footnote && <div className="pt-2">{footnote}</div>}
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
