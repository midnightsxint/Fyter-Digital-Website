/**
 * Public company identity configuration.
 * Values absent for publication are explicitly left null — never infer them.
 */
export const COMPANY = {
  brandName: 'FYTER Digital',
  legalName: 'FYTER Digital LLC',
  founder: 'Michael Bardsley',
  locationShort: 'Greenville, SC',
  locationFull: 'Greenville, South Carolina',
  serviceArea: 'Greenville and the Upstate, with projects nationwide by scope',
  email: 'fyterdigital@gmail.com',
  logo: {
    src: '/assets/aistudio/FYTER_Digital_Tech_Logo_5ea4b1a0.png',
    width: 2172,
    height: 724,
    alt: 'FYTER Digital logo',
  },
  // Explicitly unprovided values — replace null with verified details before launch.
  // e.g. email: 'hello@fyterdigital.com', phone: '(864) 555-0199', streetAddress: 'PO Box 1234, Greenville, SC 29601'
  streetAddress: null as string | null,
  mapPin: null as string | null,
  phone: null as string | null,
  calendarUrl: null as string | null,
  socialUrls: null as {
    linkedin?: string;
    github?: string;
    youtube?: string;
    instagram?: string;
    [key: string]: string | undefined;
  } | null,
  capabilityPdfUrl: '/fyter-digital-capability-statement.pdf' as string | null,
  productionOrigin: null as string | null,
  accessibilityLastReviewDate: null as string | null,
} as const;
