/**
 * Public company identity configuration.
 * Values absent for publication are explicitly left null — never infer them.
 */
const phone = '(864) 254-8706';
export const COMPANY = {
  brandName: 'FYTER Digital',
  legalName: 'FYTER Digital LLC',
  founder: 'Michael Bardsley & Stefan Dann',
  coFounders: [
    {
      name: 'Michael Bardsley',
      initials: 'MB',
      role: 'Co-Founder',
      portrait: null as { src: string; alt: string } | null,
    },
    {
      name: 'Stefan Dann',
      initials: 'SD',
      role: 'Co-Founder',
      portrait: null as { src: string; alt: string } | null,
    },
  ] as const,
  locationShort: 'Greenville, SC',
  locationFull: 'Greenville, South Carolina',
  serviceArea: 'Greenville and the Upstate, with projects nationwide by scope',
  email: 'hello@fyterdigital.com',
  productionOrigin: 'https://fyterdigital.com',
  logo: {
    src: '/assets/aistudio/fyter-brand.webp',
    width: 720,
    height: 240,
    alt: 'FYTER Digital logo',
  },
  // Explicitly unprovided values — replace null with verified details before launch.
  founderPortrait: null as { src: string; alt: string } | null,
  streetAddress: null as string | null,
  mapPin: null as string | null,
  phone,
  phoneHref: 'tel:+1' + phone.replace(/\D/g, ''),
  calendarUrl: null as string | null,
  socialUrls: null as {
    linkedin?: string;
    github?: string;
    youtube?: string;
    instagram?: string;
    [key: string]: string | undefined;
  } | null,
  capabilityPdfUrl: '/fyter-digital-capability-statement.pdf' as string | null,
  accessibilityLastReviewDate: null as string | null,
} as const;
