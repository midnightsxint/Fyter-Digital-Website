import assert from 'node:assert/strict';
import test from 'node:test';
import { releaseMode } from './release';

const revision = 'a'.repeat(40);
const information = {
  FYTER_RELEASE_MODE: 'information',
  FYTER_EXPECT_REVISION: revision,
  FYTER_RELEASE_APPROVED: 'true',
  FYTER_CONTACTS_VERIFIED: 'true',
  FYTER_LOOPBACK: 'true',
  FYTER_TRUST_PROXY: '1',
  FYTER_PUBLIC_ORIGIN: 'https://example.com',
};
const operations = {
  ...information,
  FYTER_RELEASE_MODE: 'operations',
  FYTER_INTAKE_ENABLED: 'true',
  FYTER_OPERATIONS_APPROVED: 'true',
  FYTER_STORAGE: 'persistent-single-host',
};

test('default review never enables intake, relay credentials or indexing', () => {
  assert.equal(releaseMode({}), 'review');
  for (const flag of ['FYTER_ALLOW_INDEXING', 'FYTER_INTAKE_ENABLED', 'FYTER_INTAKE_AUTH_TOKEN']) {
    assert.throws(() => releaseMode({ [flag]: 'true' }));
  }
});

test('information requires a verified build and contact details, with independent indexing approval', () => {
  assert.equal(releaseMode(information, revision), 'information');
  assert.throws(() => releaseMode(information));
  for (const key of Object.keys(information)) {
    assert.throws(() => releaseMode({ ...information, [key]: '' }, revision), key);
  }
  const indexed = { ...information, FYTER_ALLOW_INDEXING: 'true' };
  assert.throws(() => releaseMode(indexed, revision));
  assert.equal(releaseMode({ ...indexed, FYTER_INDEXING_APPROVED: 'true' }, revision), 'information');
  assert.throws(() => releaseMode({ ...information, FYTER_INTAKE_ENABLED: 'true' }, revision));
});

test('operations requires separate approval and persistent hosting', () => {
  assert.equal(releaseMode(operations, revision), 'operations');
  assert.throws(() => releaseMode({ ...operations, K_SERVICE: 'ephemeral' }, revision));
  for (const key of ['FYTER_INTAKE_ENABLED', 'FYTER_OPERATIONS_APPROVED', 'FYTER_STORAGE']) {
    assert.throws(() => releaseMode({ ...operations, [key]: '' }, revision), key);
  }
});
