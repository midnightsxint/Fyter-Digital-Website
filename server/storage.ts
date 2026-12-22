import { existsSync, lstatSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, resolve, sep } from 'node:path';
import { isApprovedProductionOrigin } from './origin';
import { retentionPolicy } from './ledger';
import { readIntakeConfigFromEnv } from './intakeAdapter';

export function privatePath(file: string | undefined, root: string, create = false) {
  if (!file || !isAbsolute(file) || resolve(file) !== file || file.startsWith(realpathSync(root) + sep))
    throw Error('Use an absolute private path outside the website');
  const parent = dirname(file);
  const dir = lstatSync(parent);
  if (parent !== realpathSync(parent) || !dir.isDirectory() || dir.mode & 0o077 || dir.uid !== process.getuid?.())
    throw Error('Private service-owned directory required');
  if (create) {
    if (existsSync(file)) throw Error('Destination exists');
  } else {
    const stat = lstatSync(file);
    if (!stat.isFile() || stat.nlink !== 1 || stat.mode & 0o077 || stat.uid !== process.getuid?.() || !stat.size)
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
  if (!config.enabled || Object.values(config.routes).some((value) => !value))
    throw Error('Approve the intake destination and all five routes');
  return privatePath(env.FYTER_LEDGER_PATH, root);
}
