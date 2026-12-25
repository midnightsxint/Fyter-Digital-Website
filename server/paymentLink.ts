import type { CommercialTierSlug } from '../src/config/pricing';

// Private operator boundary only. Never take an amount, price ID or URL from an inquiry.
// There is intentionally no request handler, purchase action, key or configured destination.
export interface ApprovedPaymentLink {
  tier: CommercialTierSlug;
  writtenProposal: string;
  approvalReference: string;
  hostedUrl: string;
}

export function stripeProposalLink(
  tier: CommercialTierSlug,
  signedProposal: string,
  grant?: ApprovedPaymentLink,
): string | null {
  if (
    !grant ||
    !signedProposal.trim() ||
    grant.writtenProposal !== signedProposal ||
    grant.tier !== tier ||
    !grant.approvalReference.trim()
  )
    return null;
  return /^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9]{6,128}$/.test(grant.hostedUrl) ? grant.hostedUrl : null;
}
