import { isApprovedProductionOrigin } from './origin';

// These switches enforce separation of approved configurations. A flag cannot prove human consent.
export function releaseMode(env: NodeJS.ProcessEnv, revision?: string) {
  const mode = env.FYTER_RELEASE_MODE ?? 'review';
  const intake = env.FYTER_INTAKE_ENABLED === 'true';
  const blocked = () => {
    throw Error('Invalid release setting or missing authorization');
  };
  if (!['review', 'information', 'operations'].includes(mode) || intake !== (mode === 'operations'))
    blocked();
  if (
    mode !== 'operations' &&
    (env.FYTER_NOTIFY_QUEUE === 'true' ||
      env.FYTER_INTAKE_ENDPOINT_URL ||
      env.FYTER_INTAKE_AUTH_TOKEN ||
      env.FYTER_WEBHOOK_SIGNING_KEY)
  )
    blocked();
  if (mode === 'review') {
    if (env.FYTER_ALLOW_INDEXING === 'true') blocked();
  } else {
    if (
      !revision ||
      env.FYTER_EXPECT_REVISION !== revision ||
      env.FYTER_RELEASE_APPROVED !== 'true' ||
      env.FYTER_CONTACTS_VERIFIED !== 'true' ||
      env.FYTER_LOOPBACK !== 'true' ||
      env.FYTER_TRUST_PROXY !== '1' ||
      !isApprovedProductionOrigin(env.FYTER_PUBLIC_ORIGIN)
    )
      blocked();
    if (
      mode === 'operations' &&
      (env.FYTER_OPERATIONS_APPROVED !== 'true' ||
        env.FYTER_STORAGE !== 'persistent-single-host' ||
        env.K_SERVICE)
    )
      blocked();
    if (env.FYTER_ALLOW_INDEXING === 'true' && env.FYTER_INDEXING_APPROVED !== 'true') blocked();
  }
  return mode;
}
