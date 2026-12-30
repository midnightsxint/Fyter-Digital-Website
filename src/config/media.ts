/**
 * Centralized manifest of FYTER Digital custom visual assets.
 * Stored as root-relative URL strings (copied to dist/src/assets by Vite) so
 * Node/tsx SSR prerendering runs without binary image loader requirements.
 */
export interface MediaAsset {
  readonly src: string;
  readonly srcSet?: string;
  readonly sizes?: string;
  readonly width?: number;
  readonly height?: number;
  readonly alt: string;
  readonly fallbackBg: string;
  readonly note?: string;
}

export const SITE_MEDIA = {
  // Approved Pass 06 base photography (local optimized WebP; originals kept untouched outside UI paths)
  p01FallsParkHero: {
    src: '/assets/media/p01-falls-park-hero-1600.webp',
    srcSet: '/assets/media/p01-falls-park-hero-800.webp 800w, /assets/media/p01-falls-park-hero-1600.webp 1600w',
    sizes: '(max-width: 767px) 100vw, 1280px',
    width: 1600,
    height: 900,
    alt: 'Water cascading over layered stone ledges at Falls Park on the Reedy River beneath a concrete arched bridge in downtown Greenville, South Carolina',
    fallbackBg: '#e2e8f0',
    note: 'Historical photograph · Falls Park on the Reedy, Greenville, SC',
  },
  p02CommercialShop: {
    src: '/assets/media/p02-commercial-shop-1200.webp',
    srcSet: '/assets/media/p02-commercial-shop-640.webp 640w, /assets/media/p02-commercial-shop-1200.webp 1200w',
    sizes: '(max-width: 767px) 100vw, 420px',
    width: 1200,
    height: 900,
    alt: 'Independent shop associate smiling behind a retail counter while assisting a customer in a black-and-white photograph',
    fallbackBg: '#e2e8f0',
    note: 'Illustrative retail scene · Not a FYTER client endorsement',
  },
  p03GreenvilleCityHall: {
    src: '/assets/media/p03-greenville-city-hall-1200.webp',
    srcSet: '/assets/media/p03-greenville-city-hall-640.webp 640w, /assets/media/p03-greenville-city-hall-1200.webp 1200w',
    sizes: '(max-width: 767px) 100vw, 420px',
    width: 1200,
    height: 900,
    alt: 'Daytime view of Greenville City Hall rising above a brick pedestrian plaza, trees and street lamps in Greenville, South Carolina',
    fallbackBg: '#dbeafe',
    note: 'Greenville City Hall, 2012 photograph · Public landmark, not a FYTER client',
  },
  p04EnterpriseTablet: {
    src: '/assets/media/p04-enterprise-tablet-1200.webp',
    srcSet: '/assets/media/p04-enterprise-tablet-640.webp 640w, /assets/media/p04-enterprise-tablet-1200.webp 1200w',
    sizes: '(max-width: 767px) 100vw, 420px',
    width: 1200,
    height: 900,
    alt: 'Retail staff member checking a tablet beside clothing racks inside a bright store',
    fallbackBg: '#e2e8f0',
    note: 'Illustrative multi-location operations scene',
  },
  p05GovServiceDesk: {
    src: '/assets/media/p05-gov-service-desk-1440.webp',
    srcSet: '/assets/media/p05-gov-service-desk-800.webp 800w, /assets/media/p05-gov-service-desk-1440.webp 1440w',
    sizes: '(max-width: 1023px) 100vw, 680px',
    width: 1440,
    height: 810,
    alt: 'Two people reviewing a printed form across a modern service counter',
    fallbackBg: '#dbeafe',
    note: 'Illustrative service-desk conversation · Not actual municipal staff',
  },
  p06GovResidentPhone: {
    src: '/assets/media/p06-gov-resident-phone-1200.webp',
    srcSet: '/assets/media/p06-gov-resident-phone-640.webp 640w, /assets/media/p06-gov-resident-phone-1200.webp 1200w',
    sizes: '(max-width: 767px) 100vw, 420px',
    width: 1200,
    height: 900,
    alt: 'Resident reading information on a smartphone while standing on a sunlit city street',
    fallbackBg: '#e2e8f0',
    note: 'Illustrative resident mobile task scene',
  },
  p07GovStaffWorkstation: {
    src: '/assets/media/p07-gov-staff-workstation-1200.webp',
    srcSet: '/assets/media/p07-gov-staff-workstation-640.webp 640w, /assets/media/p07-gov-staff-workstation-1200.webp 1200w',
    sizes: '(max-width: 767px) 100vw, 420px',
    width: 1200,
    height: 900,
    alt: 'Office professional working at a desktop computer beside a desk phone and printed calendar',
    fallbackBg: '#e2e8f0',
    note: 'Illustrative administrative workstation scene',
  },
  p08GovAccessibilityLaptop: {
    src: '/assets/media/p08-gov-accessibility-laptop-1200.webp',
    srcSet: '/assets/media/p08-gov-accessibility-laptop-640.webp 640w, /assets/media/p08-gov-accessibility-laptop-1200.webp 1200w',
    sizes: '(max-width: 767px) 100vw, 480px',
    width: 1200,
    height: 900,
    alt: 'Person using a wheelchair typing on a laptop computer at a clear wall-mounted desk',
    fallbackBg: '#e2e8f0',
    note: 'Illustrative accessible digital access scene',
  },
  p09GovMeetingRoom: {
    src: '/assets/media/p09-gov-meeting-room-1200.webp',
    srcSet: '/assets/media/p09-gov-meeting-room-640.webp 640w, /assets/media/p09-gov-meeting-room-1200.webp 1200w',
    sizes: '(max-width: 1023px) 100vw, 560px',
    width: 1200,
    height: 800,
    alt: 'Empty public meeting room arranged with rows of mesh chairs facing a projection screen and daylight windows',
    fallbackBg: '#e2e8f0',
    note: 'Illustrative meeting room · No official seal',
  },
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
  studioArchitecture: {
    src: '/src/assets/images/fyter_studio_architecture_1798475858727.webp',
    alt: 'Executive digital engineering studio at dusk with dark walnut conference table, closed matte-black laptop, brass pen, drafting notebook, and floor-to-ceiling windows overlooking twilight city skyline',
    fallbackBg: '#040d1a',
  },
  greenvilleRiverfront: {
    src: '/src/assets/images/fyter_greenville_riverfront_1798475857946.webp',
    alt: 'Twilight architectural view of a revitalized Southern riverfront commercial district with glowing brick and glass buildings and a curved steel pedestrian bridge',
    fallbackBg: '#071426',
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
  deepHouseStudio: {
    src: '/src/assets/images/deep_house_studio_1798477726282.webp',
    alt: 'Late-night executive design studio with dark walnut desk, analog turntable, glowing brass lamp, closed matte-black laptop, plum-indigo skyline, and cool teal glass reflections',
    fallbackBg: '#0c0918',
  },
  bjjDisciplineMats: {
    src: '/src/assets/images/bjj_discipline_mats_1798478267991.webp',
    alt: 'Quiet Brazilian Jiu-Jitsu academy grappling mats catching morning light through tall steel-mullioned windows, with a neatly folded cotton gi and woven belt on a walnut bench',
    fallbackBg: '#091322',
  },
  bjjCraftDetail: {
    src: '/src/assets/images/bjj_craft_detail_1798478267619.webp',
    alt: 'Editorial still life pairing heavyweight woven cotton kimono fabric with a brushed steel drafting ruler, matte-black notebook, and brass pen on dark walnut wood',
    fallbackBg: '#0d141c',
  },
  foundersStrategyTable: {
    src: '/src/assets/images/founders_strategy_table_1798478267910.webp',
    alt: 'Two side-by-side workstations across a dark walnut conference table in a historic brick-and-steel studio at dusk, with architectural sketch notebooks, espresso cups, and warm brass task lamps',
    fallbackBg: '#081220',
  },
  // Approved FYTER Systems Handoff — Phase 6–9 production assets (local /assets/aistudio/)
  fyterLogoLight: {
    src: '/assets/aistudio/fyter-logo_0eddfecc.webp',
    width: 720,
    height: 240,
    alt: 'FYTER Digital logo',
    fallbackBg: '#020e22',
  },
  bridgeHero: {
    src: '/assets/aistudio/greenville-bridge_68bccaa2.webp',
    srcSet:
      '/assets/aistudio/greenville-bridge-640_fb6d9b86.webp 640w, /assets/aistudio/greenville-bridge-960_7e8d3b35.webp 960w, /assets/aistudio/greenville-bridge_68bccaa2.webp 1440w',
    sizes: '(max-width: 900px) 100vw, 62vw',
    width: 1440,
    height: 960,
    alt: 'Liberty Bridge pedestrian suspension walkway above the Reedy River and treetops at dusk in Greenville, South Carolina',
    fallbackBg: '#f2f8ff',
    note: 'Greenville, South Carolina · Location photograph',
  },
  cafeScene: {
    src: '/assets/aistudio/cafe_f80b96d8.webp',
    width: 1800,
    height: 1121,
    alt: 'Open laptop on a café counter framing the ONE HOUSE interactive owner concept screen',
    fallbackBg: '#04152e',
  },
  deskScene: {
    src: '/assets/aistudio/desk_eaffbc45.webp',
    width: 1800,
    height: 1200,
    alt: 'Open laptop on a sunlit wood desk framing the fictional commercial service estimate screen',
    fallbackBg: '#ffffff',
  },
  screenLocations: {
    src: '/work/locations.webp',
    alt: 'Central has an outdated menu on one of four displays. The store manager needs to check the player connection and confirm the approved version.',
    fallbackBg: '#04152e',
    note: 'ONE HOUSE · Concept',
  },
  screenReviewed: {
    src: '/work/reviewed.webp',
    alt: 'One location has been reviewed. The store manager still needs to verify the physical display. No equipment is connected.',
    fallbackBg: '#04152e',
    note: 'ONE HOUSE · Concept',
  },
  screenResident: {
    src: '/work/resident.webp',
    alt: 'The resident portal combines a record search with a directory of departments, services and meetings.',
    fallbackBg: '#e0f1ff',
    note: 'Alder Crossing · Fictional town',
  },
  screenStaff: {
    src: '/work/staff.webp',
    alt: 'The publishing desk shows four sample records and their publication status.',
    fallbackBg: '#e0f1ff',
    note: 'Alder Crossing · Staff demo',
  },
  screenReview: {
    src: '/work/review.webp',
    alt: 'A reviewer can check accuracy, links and reading order before approving a revision or sending it back.',
    fallbackBg: '#e0f1ff',
    note: 'Alder Crossing · Review demo',
  },
  screenDocument: {
    src: '/work/document.webp',
    alt: 'The library access meeting agenda includes an HTML version and a plain text download.',
    fallbackBg: '#f9faf2',
    note: 'Alder Crossing · Sample agenda',
  },
  screenEstimate: {
    src: '/work/estimate.webp',
    alt: 'A customer chooses a washer, dryer or refrigerator. The next questions depend on that selection.',
    fallbackBg: '#ffffff',
    note: 'Commercial · Sample request',
  },
  screenSummary: {
    src: '/work/summary.webp',
    alt: 'The customer can edit the appliance, symptom and visit preference. No booking is made or request sent.',
    fallbackBg: '#ffffff',
    note: 'Commercial · Sample summary',
  },
  // Verified P-series supporting photography (optimized WebP; P11 excluded due to unrelated non-local wall signage)
  p10CommercialOwners: {
    src: '/assets/aistudio/P10_48131a8a.webp',
    alt: 'Two independent shop owners smiling behind a wooden counter beside a point-of-sale tablet',
    fallbackBg: '#edf4ff',
    note: 'Illustrative small-business scene · Not a FYTER client endorsement',
  },
  p12CafeMenuCounter: {
    src: '/assets/aistudio/P12_f7af5fb0.webp',
    alt: 'Staff member speaking with a customer at a bright cafe counter beneath three static wall menu boards',
    fallbackBg: '#edf4ff',
    note: 'Illustrative static menu board environment · Not a connected display installation',
  },
  p13RepairTechnician: {
    src: '/assets/aistudio/P13_d108a80a.webp',
    alt: 'Technician reviewing information on a laptop at a service workbench',
    fallbackBg: '#edf4ff',
    note: 'Illustrative service-desk scene · Not a FYTER client endorsement',
  },
  p14OwnerLaptop: {
    src: '/assets/aistudio/P14_abf10f13.webp',
    alt: 'Small business owner smiling while reviewing a laptop on a sunlit wood table beside a cup of coffee',
    fallbackBg: '#edf4ff',
    note: 'Illustrative business-owner scene · Not a FYTER client endorsement',
  },
  p15WarehouseOps: {
    src: '/assets/aistudio/P15_a52443aa.webp',
    alt: 'Workers moving pallets down an industrial warehouse aisle while a coordinator checks a tablet beside storage racks',
    fallbackBg: '#0b1b34',
    note: 'Illustrative multi-location operations environment · Not a FYTER client site',
  },
  p16WarehouseClipboard: {
    src: '/assets/aistudio/P16_53e20af4.webp',
    alt: 'Warehouse team member checking a printed clipboard beside labeled inventory shelving',
    fallbackBg: '#0b1b34',
    note: 'Illustrative inventory review scene · Not a FYTER client site',
  },
  p17TeamReview: {
    src: '/assets/aistudio/P17_bf0f1560.webp',
    alt: 'Two colleagues reviewing printed operational notes beside an open laptop at a meeting table',
    fallbackBg: '#edf4ff',
    note: 'Illustrative team planning scene · Not FYTER staff',
  },
  p18WorkshopLaptop: {
    src: '/assets/aistudio/P18_4c80c825.webp',
    srcSet: '/assets/aistudio/P18_4c80c825-640.webp 640w, /assets/aistudio/P18_4c80c825.webp 1400w',
    sizes: '(max-width: 1023px) 100vw, 760px',
    width: 1400,
    height: 933,
    alt: 'Open laptop resting on a busy craftsman workbench alongside hand tools and sketched notes',
    fallbackBg: '#edf4ff',
    note: 'Illustrative business workspace scene',
  },
  p19StorefrontExterior: {
    src: '/assets/aistudio/P19_944b4e2e.webp',
    alt: 'Illustrative street-facing retail storefront with display windows, bicycle and sidewalk chalkboard sign',
    fallbackBg: '#edf4ff',
    note: 'Illustrative storefront scene (French window lettering) · Not a FYTER client location',
  },
  p20SupportTeam: {
    src: '/assets/aistudio/P20_70a94121.webp',
    alt: 'Two service team members wearing headsets while answering customer inquiries at laptops',
    fallbackBg: '#edf4ff',
    note: 'Illustrative inquiry-handling team · Not FYTER staff',
  },
  p24Consultation: {
    src: '/assets/aistudio/P24_f68cd983.webp',
    alt: 'Two colleagues reviewing printed binders and reference documents across a bright conference table',
    fallbackBg: '#edf4ff',
    note: 'Illustrative project consultation scene · Not FYTER staff',
  },
  p25ProposalPlanning: {
    src: '/assets/aistudio/P25_d7a00add.webp',
    alt: 'Overhead view of two people reviewing printed planning forms and taking notes in a spiral notebook',
    fallbackBg: '#edf4ff',
    note: 'Illustrative scope planning scene',
  },
} as const satisfies Record<string, MediaAsset>;
