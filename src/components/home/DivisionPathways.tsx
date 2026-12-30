import { measure } from '../../lib/measurement';
import { ArrowRight, KeyRound, Landmark, Layers, Store, UserCheck, Workflow, Eye } from 'lucide-react';
import { Link } from '../../lib/router';

const TRUST_LINKS = [
  { icon: UserCheck, label: 'Meet the founders', to: '/about' },
  { icon: Workflow, label: 'Six-stage process', to: '/process' },
  { icon: Eye, label: 'Accessibility goals', to: '/accessibility' },
  { icon: KeyRound, label: 'What you own', to: '/process#ownership' },
];

const EXAMPLES = [
  {
    name: 'Commercial',
    icon: Store,
    title: 'Request a repair estimate',
    description: 'Choose an appliance and see how the form adapts to the problem.',
    demo: '/demo/service',
    division: '/commercial',
  },
  {
    name: 'Government',
    icon: Landmark,
    title: 'Find a meeting agenda',
    description: 'Look up a public meeting in the fictional town of Alder Crossing.',
    demo: '/demo/municipal?view=meetings',
    division: '/government',
  },
  {
    name: 'Enterprise',
    icon: Layers,
    title: 'Review a branch update',
    description: 'Use the ONE HOUSE concept to spot an outdated menu at one location.',
    demo: '/enterprise#owner-preview',
    division: '/enterprise',
  },
];

export function DivisionPathways() {
  return (
    <section id="audiences" aria-labelledby="examples-heading" className="border-b border-[var(--hairline)]">
      <div className="bg-[var(--wash)] border-b border-[var(--hairline)]">
        <ul className="container-fyter grid grid-cols-2 gap-x-3 py-2 md:flex md:justify-between">
          {TRUST_LINKS.map(({ icon: Icon, label, to }) => (
            <li key={label}>
              <Link to={to} className="flex items-center gap-2 min-h-11 text-xs sm:text-sm font-semibold hover:underline underline-offset-4">
                <Icon size={16} aria-hidden="true" className="shrink-0 text-[var(--primary-text)]" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div id="try-the-work" className="container-fyter py-10 sm:py-14 lg:py-16">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--primary-text)]">
          FYTER Digital · Greenville, SC
        </p>
        <div className="mt-3 mb-7 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="examples-heading" className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">
            Try the work for yourself.
          </h2>
          <p className="text-sm text-[var(--secondary)]">Interactive examples with sample data.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3 md:gap-8">
          {EXAMPLES.map(({ name, icon: Icon, title, description, demo, division }) => (
            <article key={name} className="border-t border-[var(--hairline)] pt-5 flex flex-col">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--secondary)]">
                <Icon size={18} className="text-[var(--primary-text)]" aria-hidden="true" />
                {name}
              </h3>
              <Link to={demo} onClick={() => measure('example_click', name.toLowerCase())} className="inline-flex items-center justify-between gap-3 mt-1 min-h-12 text-xl font-bold tracking-tight text-[var(--primary-text)] hover:underline underline-offset-4">
                {title}
                <ArrowRight aria-hidden="true" className="shrink-0" size={19} />
              </Link>
              <p className="flex-1 mt-1 text-[15px] leading-relaxed text-[var(--secondary)]">{description}</p>
              <Link to={division} className="inline-flex items-center w-fit min-h-11 mt-1 text-sm font-semibold underline underline-offset-4 hover:text-[var(--primary-text)]">
                Explore {name.toLowerCase()} services
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
