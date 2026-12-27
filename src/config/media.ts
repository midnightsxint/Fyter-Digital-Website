/**
 * Centralized manifest of FYTER Digital custom visual assets.
 * Stored as root-relative URL strings (copied to dist/src/assets by Vite) so
 * Node/tsx SSR prerendering runs without binary image loader requirements.
 */
export interface MediaAsset {
  readonly src: string;
  readonly alt: string;
  readonly fallbackBg: string;
}

export const SITE_MEDIA = {
  heroBackdrop: {
    src: '/src/assets/images/fyter_hero_backdrop_1797890734032.webp',
    alt: '',
    fallbackBg: '#030a14',
  },
  commercialShowcase: {
    src: '/src/assets/images/fyter_commercial_showcase_1797890734760.webp',
    alt: 'Modern matte-black steel commercial building at blue hour with glowing glass bays and subtle cobalt reflections',
    fallbackBg: '#071426',
  },
  municipalCivic: {
    src: '/src/assets/images/fyter_municipal_civic_1797890735098.webp',
    alt: 'Illuminated municipal hall and arched pedestrian bridge reflecting over calm dark water at twilight',
    fallbackBg: '#071426',
  },
  enterpriseNetwork: {
    src: '/src/assets/images/fyter_enterprise_network_1797890735489.webp',
    alt: 'Precision-aligned obsidian acrylic and smoked architectural glass blocks lit with sapphire edge light',
    fallbackBg: '#030a14',
  },
  engineeringDesk: {
    src: '/src/assets/images/fyter_engineering_desk_1797890735530.webp',
    alt: 'Architect and software engineer workspace with dark walnut desk, graph paper notebook sketches, pen and laptop',
    fallbackBg: '#071426',
  },
  processBlueprint: {
    src: '/src/assets/images/fyter_process_blueprint_1797890736430.webp',
    alt: 'Stacked matte-black drafting sheets and brushed charcoal metal plates with crisp alignment lines and blue edge light',
    fallbackBg: '#030a14',
  },
  deviceShowcase: {
    src: '/src/assets/images/fyter_device_showcase_1797965801888.webp',
    alt: 'Laptop, tablet, and smartphone displaying commercial and municipal web interfaces on a dark slate studio desk',
    fallbackBg: '#040d1a',
  },
  greenvilleBridge: {
    src: '/assets/aistudio/IMG_0546_dfe563b6.webp',
    alt: 'Liberty Bridge suspension walkway glowing at sunset over the Reedy River at Falls Park in Greenville, South Carolina',
    fallbackBg: '#0f1024',
  },
  blueRidgeMountains: {
    src: '/assets/aistudio/IMG_0547_b3b22804.webp',
    alt: 'Blue Ridge Mountains panorama showing layered misty blue ridges under golden sunbeams and autumn treetops near Greenville, South Carolina',
    fallbackBg: '#0c1c28',
  },
} as const satisfies Record<string, MediaAsset>;
