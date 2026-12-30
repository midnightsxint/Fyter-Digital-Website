export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  link?: {
    label: string;
    path: string;
  };
}

export const HOME_FAQS: readonly FaqItem[] = [
  {
    id: 'domain',
    question: 'Can we keep our domain?',
    answer:
      'Usually, if your organization controls the registrar and DNS records. We confirm account access and existing email records before making any DNS change.',
    link: {
      label: 'See ownership and transfer steps',
      path: '/process#ownership',
    },
  },
  {
    id: 'updates',
    question: 'Who updates the site?',
    answer:
      'Either your team or ours—depending on the agreed workflow. We define who can edit, review and publish routine changes, then test those roles before handoff.',
    link: {
      label: 'Explore delivery process and roles',
      path: '/process',
    },
  },
  {
    id: 'pricing',
    question: 'What determines the price?',
    answer:
      'Scope depends on page count, custom workflows, content or copywriting needs, migrations, accessibility remediation, third-party integrations and whether ongoing care is included.',
    link: {
      label: 'Compare commercial options',
      path: '/pricing',
    },
  },
  {
    id: 'try-workflow',
    question: 'Can our staff try the workflow?',
    answer:
      'Yes. Open the interactive service estimate, town publishing simulation or owner review preview right from this site using fictional data before requesting a scope.',
    link: {
      label: 'Jump to live examples',
      path: '/#try-the-work',
    },
  },
] as const;
