import { existsSync, lstatSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, resolve, sep } from 'node:path';
import { isApprovedProductionOrigin } from './origin';
import { retentionPolicy } from './ledger';
import { isIntakeConfigured, readIntakeConfigFromEnv } from './intakeAdapter';

export function privatePath(file: string | undefined, root: string, create = false) {
  if (!file || !isAbsolute(file) || resolve(file) !== file || file.startsWith(realpathSync(root) + sep))
    throw Error('Use an absolute private path outside the website');
  const parent = dirname(file);
  const dir = lstatSync(parent);
  if (
    parent !== realpathSync(parent) ||
    !dir.isDirectory() ||
    dir.mode & 0o077 ||
    dir.uid !== process.getuid?.()
  )
    throw Error('Private service-owned directory required');
  if (create) {
    if (existsSync(file)) throw Error('Destination exists');
  } else {
    const stat = lstatSync(file);
    if (
      !stat.isFile() ||
      stat.nlink !== 1 ||
      stat.mode & 0o077 ||
      stat.uid !== process.getuid?.() ||
      !stat.size
    )
      throw Error('Private initialized ledger required');
  }
  return file;
}

export function requireDurableIntake(env: NodeJS.ProcessEnv, root: string) {
  if (env.K_SERVICE || env.FYTER_STORAGE !== 'persistent-single-host')
    throw Error('SQLite intake requires a persistent single host outside Cloud Run');
  if (!retentionPolicy(env).approved) throw Error('Approve the intake retention policy before activation');
  const config = readIntakeConfigFromEnv(env);
  const origins = [env.FYTER_PUBLIC_ORIGIN, ...(env.FYTER_ALLOWED_ORIGINS || '').split(',')].filter(Boolean);
  if (!origins.length || origins.some((origin) => isApprovedProductionOrigin(origin) !== origin?.trim()))
    throw Error('Specify exact HTTPS origins');
  if (!isIntakeConfigured(config) || Object.values(config.routes).some((value) => !value))
    throw Error('Approve the intake destination and all five routes');
  if (
    config.mode === 'first-party' &&
    (env.FYTER_OPERATORS_APPROVED !== 'true' ||
      (env.FYTER_NOTIFY_QUEUE && !['true', 'false'].includes(env.FYTER_NOTIFY_QUEUE)))
  )
    throw Error('Review the first-party operator and notice configuration');
  for (const [name, min, max] of [
    ['FYTER_RATE_LIMIT_MAX', 1, 1000],
    ['FYTER_RATE_LIMIT_WINDOW_MS', 1000, 86400000],
  ] as const) {
    const value = env[name];
    if (value !== undefined && (!/^\d+$/.test(value) || Number(value) < min || Number(value) > max))
      throw Error('Invalid intake rate policy');
  }
  return privatePath(env.FYTER_LEDGER_PATH, root);
}
