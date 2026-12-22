import React from 'react';
import { COMPANY } from '../config/company';

export function DirectContact({ className = 'inline-link' }: { className?: string }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      <a className={className} href={COMPANY.phoneHref}>
        {COMPANY.phone}
      </a>
      {COMPANY.email && (
        <a className={className} href={`mailto:${COMPANY.email}`}>
          {COMPANY.email}
        </a>
      )}
    </span>
  );
}
