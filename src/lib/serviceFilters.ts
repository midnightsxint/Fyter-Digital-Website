import {
  SERVICE_DETAILS,
  type ServiceAudience,
  type ServiceDetail,
  type ServiceNeed,
  type ServiceScopeStatus,
} from '../content/services';
import { findRoute } from '../config/routes';
import { buildProposalHref } from './proposalPreset';
import type { Division } from '../shared/inquirySchema';

export const ALLOWED_AUDIENCES: readonly { id: ServiceAudience; label: string }[] = [
  { id: 'commercial', label: 'Commercial' },
  { id: 'government', label: 'Government' },
  { id: 'enterprise', label: 'Enterprise' },
];

export const ALLOWED_NEEDS: readonly { id: ServiceNeed; label: string }[] = [
  { id: 'find-and-request', label: 'Win & capture requests' },
  { id: 'local-visibility', label: 'Local visibility & listings' },
  { id: 'routing-and-ops', label: 'Inquiry routing & CRM' },
  { id: 'public-publishing', label: 'Public publishing & CMS' },
  { id: 'accessibility-and-docs', label: 'Accessibility & documents' },
  { id: 'hosting-and-recovery', label: 'Hosting & recovery' },
  { id: 'multi-location', label: 'Multi-location control' },
];

export const ALLOWED_STATUSES: readonly { id: ServiceScopeStatus; label: string }[] = [
  { id: 'Included in base scope', label: 'Base scope' },
  { id: 'Scoped by agreement', label: 'Scoped by agreement' },
  { id: 'Concept architecture', label: 'Concept architecture' },
];

const AUDIENCE_SET = new Set<string>(ALLOWED_AUDIENCES.map((a) => a.id));
const NEED_SET = new Set<string>(ALLOWED_NEEDS.map((n) => n.id));
const STATUS_SET = new Set<string>(ALLOWED_STATUSES.map((s) => s.id));

export interface ServiceFilterState {
  audiences: ServiceAudience[];
  needs: ServiceNeed[];
  statuses: ServiceScopeStatus[];
}

export const EMPTY_SERVICE_FILTERS: ServiceFilterState = {
  audiences: [],
  needs: [],
  statuses: [],
};

function parseAllowlistedList<T extends string>(raw: string | null, allow: Set<string>): T[] {
  if (!raw) return [];
  const out: T[] = [];
  for (const token of raw.split(',')) {
    const clean = token.trim();
    if (allow.has(clean) && !out.includes(clean as T)) {
      out.push(clean as T);
    }
  }
  return out;
}

export function parseServiceFilters(search: string): ServiceFilterState {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  return {
    audiences: parseAllowlistedList<ServiceAudience>(params.get('audience'), AUDIENCE_SET),
    needs: parseAllowlistedList<ServiceNeed>(params.get('need'), NEED_SET),
    statuses: parseAllowlistedList<ServiceScopeStatus>(params.get('status'), STATUS_SET),
  };
}

export function buildServiceFilterSearch(filters: ServiceFilterState): string {
  const params = new URLSearchParams();
  if (filters.audiences.length > 0) params.set('audience', filters.audiences.join(','));
  if (filters.needs.length > 0) params.set('need', filters.needs.join(','));
  if (filters.statuses.length > 0) params.set('status', filters.statuses.join(','));
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function countActiveServiceFilters(filters: ServiceFilterState): number {
  return filters.audiences.length + filters.needs.length + filters.statuses.length;
}

/**
 * Filter SERVICE_DETAILS using OR within each facet and AND across facets.
 */
export function filterServices(
  filters: ServiceFilterState,
  catalog: readonly ServiceDetail[] = SERVICE_DETAILS,
): ServiceDetail[] {
  return catalog.filter((service) => {
    const matchAudience =
      filters.audiences.length === 0 ||
      filters.audiences.some((aud) => service.audience.includes(aud));
    const matchNeed =
      filters.needs.length === 0 ||
      filters.needs.some((need) => service.buyerNeed.includes(need));
    const matchStatus =
      filters.statuses.length === 0 ||
      filters.statuses.includes(service.scopeStatus);
    return matchAudience && matchNeed && matchStatus;
  });
}

function isApprovedInternalPath(href: string): boolean {
  const base = href.split(/[?#]/)[0];
  return findRoute(base) !== null;
}

export function resolveEvidenceLinks(service: ServiceDetail) {
  return service.evidenceLinks.filter((item) => isApprovedInternalPath(item.path));
}

export function resolveRelatedServices(service: ServiceDetail): ServiceDetail[] {
  const bySlug = new Map(SERVICE_DETAILS.map((s) => [s.slug, s]));
  return service.relatedSlugs
    .map((slug) => bySlug.get(slug))
    .filter((item): item is ServiceDetail => Boolean(item));
}

export function getDivisionFromSearch(search: string): Division | null {
  const raw = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search).get('division');
  if (raw === 'commercial' || raw === 'government' || raw === 'enterprise') return raw;
  return null;
}

/**
 * Build an editable proposal preset honoring explicit buyer division context
 * while never assigning a commercial tier to government proposals.
 */
export function resolveServiceProposalHref(
  service: ServiceDetail,
  explicitDivision?: Division | null,
): string {
  const defaultDivision: Division =
    service.slug === 'municipal-websites' || service.slug === 'accessibility'
      ? 'government'
      : service.slug === 'multi-location'
        ? 'enterprise'
        : 'commercial';

  const division = explicitDivision ?? defaultDivision;
  return buildProposalHref({
    division,
    service: service.slug,
  });
}
