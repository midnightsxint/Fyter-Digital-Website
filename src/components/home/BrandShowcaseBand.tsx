import { SITE_MEDIA } from '../../config/media';
import { Link } from '../../lib/router';

export function BrandShowcaseBand() {
  const boardroom = SITE_MEDIA.p99BoardroomLaptop;
  const mobile = SITE_MEDIA.p99MobileDesk;
  const daylight = SITE_MEDIA.p99DaylightLaptop;
  const shelter = SITE_MEDIA.p99NightShelter;

  return (
    <section
      id="brand-in-frame"
      aria-label="FYTER Digital visual identity showcase"
      className="bg-[var(--obsidian)] text-white"
    >
      {/* Full-bleed edge-to-edge boardroom hero strip — the page IS the photo */}
      <figure className="relative w-full overflow-hidden bg-[#dce1e6]">
        <img
          src={boardroom.src}
          width={boardroom.width}
          height={boardroom.height}
          alt={boardroom.alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="block w-full h-[clamp(300px,42vw,630px)] object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 sm:h-3/5"
          style={{
            background: 'linear-gradient(0deg, rgba(3,10,21,0.97) 0%, rgba(3,10,21,0.72) 55%, transparent 100%)',
          }}
        />
        <figcaption className="absolute inset-x-0 bottom-0">
          <div className="container-fyter py-6 sm:py-8 lg:py-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9ec5ff]">
                FYTER brand study
              </p>
              <p className="text-[clamp(1.35rem,2.6vw,2.25rem)] font-bold tracking-[-0.03em] leading-tight text-white [text-wrap:balance]">
                One identity across every screen.
              </p>
            </div>
            <Link
              to="/work"
              className="text-sm font-semibold text-[#dceaff] hover:text-white hover:underline underline-offset-4 shrink-0"
            >
              Explore selected work →
            </Link>
          </div>
        </figcaption>
      </figure>

      <details className="bg-[#030a15]">
        <summary className="container-fyter py-4 text-sm font-semibold text-[#dceaff] cursor-pointer hover:underline underline-offset-4">
          View mobile, desktop and signage mockups
        </summary>
        <div className="grid grid-cols-2 md:grid-cols-12">
          {/* Wide overhead mobile + laptop desk */}
          <figure className="col-span-2 md:col-span-6 overflow-hidden bg-[#2b241d]">
            <img
              src={mobile.src}
              width={mobile.width}
              height={mobile.height}
              alt={mobile.alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="block w-full h-full aspect-[3/2] md:aspect-auto object-cover object-center"
            />
          </figure>

          {/* Portrait sunlit blinds laptop — true natural vertical framing */}
          <figure className="md:col-span-3 overflow-hidden bg-[#0b182e]">
            <img
              src={daylight.src}
              width={daylight.width}
              height={daylight.height}
              alt={daylight.alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="block w-full h-full aspect-[3/4] object-cover object-center"
            />
          </figure>

          {/* Portrait nighttime transit shelter poster — true natural vertical framing */}
          <figure className="md:col-span-3 overflow-hidden bg-[#0a0f18]">
            <img
              src={shelter.src}
              width={shelter.width}
              height={shelter.height}
              alt={shelter.alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="block w-full h-full aspect-[3/4] object-cover object-center"
            />
          </figure>
        </div>
      </details>

      <div className="bg-[#030a15] border-b border-white/10">
        <div className="container-fyter py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9cb6d8]">
          <span>Concept mockups for the FYTER Digital brand.</span>
          <span className="font-mono tracking-[0.04em]">Desktop · Mobile · Signage</span>
        </div>
      </div>
    </section>
  );
}
