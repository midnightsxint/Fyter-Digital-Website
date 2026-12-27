import { lazy, Suspense, useEffect, useState } from 'react';
import { useSensory } from '../sensory/SensoryEngine';

// Keep the existing event contract available immediately, including on the prerendered homepage.
const capability = 'fyter:open-capability-statement';
const checklist = 'fyter:open-seo-checklist';
export function triggerCapabilityStatement() {
  window.dispatchEvent(new CustomEvent(capability));
}
export function triggerSeoChecklist() {
  window.dispatchEvent(new CustomEvent(checklist));
}

const Statement = lazy(() => import('./CapabilityStatementModal'));
const Checklist = lazy(() => import('./SeoChecklistModal'));
const Commands = lazy(() => import('./CommandPalette').then(m => ({ default: m.CommandPalette })));

export function BuyerDialogs() {
  const [active, setActive] = useState<string>();
  const { commandOpen } = useSensory();
  useEffect(() => {
    const open = (event: Event) => setActive(event.type);
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(undefined);
    };
    window.addEventListener(capability, open);
    window.addEventListener(checklist, open);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener(capability, open);
      window.removeEventListener(checklist, open);
      window.removeEventListener('keydown', escape);
    };
  }, []);
  if (!active && !commandOpen) return null;
  const close = () => setActive(undefined);
  return (
    <Suspense fallback={<p role="status">Opening dialog…</p>}>
      {commandOpen ? <Commands /> : active === capability ? <Statement close={close} /> : <Checklist close={close} />}
    </Suspense>
  );
}
