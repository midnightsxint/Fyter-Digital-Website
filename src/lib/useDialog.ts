import { useEffect, useRef } from 'react';

// Make siblings inert at each ancestor so nested overlays remain independently usable.
export function useDialog(open: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const trigger = document.activeElement as HTMLElement | null;
    const previous = document.body.style.overflow;
    const hidden: HTMLElement[] = [];
    for (let node: HTMLElement | null = dialog; node && node !== document.body; node = node.parentElement) {
      for (const sibling of Array.from(node.parentElement?.children ?? [])) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          hidden.push(sibling);
        }
      }
    }
    document.body.style.overflow = 'hidden';
    const stops = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:enabled, a[href], input:enabled, select:enabled, textarea:enabled, [tabindex="0"]',
        ),
      ).filter((el) => el.tabIndex >= 0 && el.getClientRects().length);
    const trap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const list = stops();
      const index = list.indexOf(document.activeElement as HTMLElement);
      if (index < 0 || (e.shiftKey ? index === 0 : index === list.length - 1)) {
        e.preventDefault();
        (e.shiftKey ? list.at(-1) : list[0])?.focus();
      }
    };
    dialog.addEventListener('keydown', trap);
    stops()[0]?.focus();
    return () => {
      dialog.removeEventListener('keydown', trap);
      hidden.forEach((el) => {
        el.inert = false;
      });
      document.body.style.overflow = previous;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [open]);
  return ref;
}
