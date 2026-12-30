import { ALLOWED_CAMPAIGN_CODES } from '../shared/campaign';
import { findRoute } from '../config/routes';
import { PUBLIC_FLAGS } from '../config/flags';

type EventName =
  | 'visit'
  | 'division_selected'
  | 'proposal_click'
  | 'example_click'
  | 'package_selected'
  | 'telephone_click'
  | 'email_click'
  | 'statement_click'
  | 'calendar_click'
  | 'inquiry_failed'
  | 'inquiry_accepted'
  | 'crm_synced';
type Campaign = (typeof ALLOWED_CAMPAIGN_CODES)[number];
let campaign: Campaign = 'direct';

export function rememberCampaign(source: string) {
  const code = ALLOWED_CAMPAIGN_CODES.find((c) => c === source);
  if (code) campaign = code;
}
export function campaignCode() {
  const query = new URLSearchParams(location.search);
  return ALLOWED_CAMPAIGN_CODES.find((c) => c === query.get('utm_campaign')) ?? campaign;
}

// An approved, consent-aware integration can subscribe. No external SDK or raw URL.
export function measure(event: EventName, category?: string) {
  if (!PUBLIC_FLAGS.analyticsEnabled || !PUBLIC_FLAGS.analyticsProvider) return;
  try {
    if (JSON.parse(localStorage.getItem('fyter_cookie_prefs') || '{}').analytics !== true) return;
    const path = findRoute(location.pathname)?.path;
    if (!path) return;
    window.dispatchEvent(
      new CustomEvent('fyter:measure', { detail: { event, path, category, campaign: campaignCode() } }),
    );
  } catch {
    /* Optional measurement must never interrupt an inquiry. */
  }
}
