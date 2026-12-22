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
      'Usually, if you control the registration and DNS. We check access and existing email records before a change.',
    link: {
      label: 'See launch and DNS transfer steps',
      path: '/process',
    },
  },
  {
    id: 'software',
    question: 'Can you work with our existing software?',
    answer:
      'We review the vendor’s access rules, licensing and interfaces before committing to an integration.',
    link: {
      label: 'Explore inquiry routing & automation',
      path: '/services/automation',
    },
  },
  {
    id: 'solicitations',
    question: 'Do you respond to public solicitations?',
    answer:
      'Send the public notice, deadline and permitted contact process through our procurement page.',
    link: {
      label: 'Go to Procurement & Qualifications',
      path: '/government/procurement',
    },
  },
  {
    id: 'review',
    question: 'Can we start with a review?',
    answer:
      'Yes. Send your public website and tell us which customer task matters most.',
    link: {
      label: 'Request a free website audit',
      path: '/audit',
    },
  },
] as const;
