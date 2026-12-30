import { ArrowRight } from 'lucide-react';
import { SITE_MEDIA } from '../../config/media';

export function HomeHero() {
  const bridge = SITE_MEDIA.bridgeHero;

  return (
    <section
      aria-labelledby="home-hero-heading"
      className="fy-sys-hero border-b border-[var(--hairline)]"
    >
      <div className="fy-sys-hero-media" aria-hidden="true">
        <img
          src={bridge.src}
          srcSet={bridge.srcSet}
          sizes={bridge.sizes}
          width={bridge.width}
          height={bridge.height}
          alt=""
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
      </div>

      <div className="container-fyter relative z-10 py-11 sm:py-16 lg:py-[96px]">
        <div className="max-w-[700px]">
          <p className="fy-sys-over">Digital infrastructure</p>
          <h1
            id="home-hero-heading"
            className="mt-5 sm:mt-6 text-[clamp(2rem,3.85vw,3.45rem)] font-bold tracking-[-0.045em] leading-[1.07] text-[#081d3c]"
          >
            Engineered for Business.
            <br />
            <span className="text-[#0755df]">Built for Communities.</span>
          </h1>
          <p className="mt-5 text-[16px] sm:text-[19px] lg:text-[20px] leading-[1.55] text-[#394d67] max-w-[490px]">
            We build websites and software that help businesses take requests, towns publish updates and owners manage
            multiple locations.
          </p>
          <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-4 sm:gap-7">
            <a
              href="#audiences"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-lg bg-[#0755df] px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#0544be]"
            >
              <span>Explore solutions</span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a
              href="#try-the-work"
              className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-bold text-[#0755df] hover:underline underline-offset-4"
            >
              <span>See our systems</span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
