import test from 'node:test';
import assert from 'node:assert/strict';
import { inquiryPayloadSchema, isSafeHttpUrl } from './inquirySchema';

test('isSafeHttpUrl accepts valid http(s) URLs and rejects credentials or bad schemes', () => {
  assert.equal(isSafeHttpUrl('https://example.com'), true);
  assert.equal(isSafeHttpUrl('http://town.example.org/bid/123'), true);
  assert.equal(isSafeHttpUrl('https://user:pass@example.com'), false);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,hi'), false);
  assert.equal(isSafeHttpUrl('ftp://example.com'), false);
  assert.equal(isSafeHttpUrl('not-a-url'), false);
});

test('commercial proposal validates required fields and rejects unexpected keys', () => {
  const valid = inquiryPayloadSchema.safeParse({
    kind: 'commercial_proposal',
    name: 'José Álvarez-Kim',
    business: 'Upstate Repairs',
    email: 'owner@example.com',
    service: 'website-design',
    objectives: 'Replace our gallery page with clear service areas and estimate steps.',
    sourceRoute: '/proposal',
  });
  assert.equal(valid.success, true);

  const unexpected = inquiryPayloadSchema.safeParse({
    kind: 'commercial_proposal',
    name: 'Test User',
    business: 'Test Co',
    email: 'owner@example.com',
    service: 'website-design',
    objectives: 'Replace our gallery page with clear service areas.',
    injectedField: 'bad',
  });
  assert.equal(unexpected.success, false);
});

test('government proposal does not require .gov email and rejects manipulated service enums', () => {
  const nonGov = inquiryPayloadSchema.safeParse({
    kind: 'government_proposal',
    organization: 'Town of Sample Creek',
    name: 'Pat Rivera',
    email: 'clerk@samplecreek.org',
    service: 'municipal-websites',
    scope: 'Migrate council agendas and streamline staff publishing roles.',
    deadline: '2027-02-15',
    deadlineTimezone: 'ET',
  });
  assert.equal(nonGov.success, true);

  const badEnum = inquiryPayloadSchema.safeParse({
    kind: 'government_proposal',
    organization: 'Town of Sample Creek',
    name: 'Pat Rivera',
    email: 'clerk@samplecreek.org',
    service: 'fake-service',
    scope: 'Migrate council agendas.',
  });
  assert.equal(badEnum.success, false);
});

test('contact requires organization for public intents and allows empty message only for capability intent', () => {
  const capabilityNoOrg = inquiryPayloadSchema.safeParse({
    kind: 'contact',
    intent: 'capability',
    name: 'Dana Lee',
    email: 'dana@example.org',
  });
  assert.equal(capabilityNoOrg.success, false);

  const capabilityValid = inquiryPayloadSchema.safeParse({
    kind: 'contact',
    intent: 'capability',
    name: 'Dana Lee',
    organization: 'Sample County',
    email: 'dana@example.org',
  });
  assert.equal(capabilityValid.success, true);

  const inquiryNoMsg = inquiryPayloadSchema.safeParse({
    kind: 'contact',
    intent: 'inquiry',
    name: 'Dana Lee',
    email: 'dana@example.com',
  });
  assert.equal(inquiryNoMsg.success, false);
});

test('audit validates publicUrl without embedded credentials and blocks honeypot spam', () => {
  const badUrl = inquiryPayloadSchema.safeParse({
    kind: 'audit',
    name: 'Sam Patel',
    email: 'sam@example.com',
    publicUrl: 'https://admin:secret@example.com',
  });
  assert.equal(badUrl.success, false);

  const spam = inquiryPayloadSchema.safeParse({
    kind: 'audit',
    name: 'Sam Patel',
    email: 'sam@example.com',
    publicUrl: 'https://example.com',
    websiteTrap: 'http://spam.example',
  });
  assert.equal(spam.success, false);
});

test('enterprise proposal accepts locationCount/existingSystems and government rejects tier and partial deadlineTime', () => {
  const ent = inquiryPayloadSchema.safeParse({
    kind: 'enterprise_proposal',
    name: 'Jordan Miles',
    business: 'Upstate Clinics Group',
    email: 'ops@example.com',
    service: 'multi-location',
    objectives: 'Standardize hours and inquiry routing across 6 branches.',
    locationCount: '6',
    existingSystems: 'Booking portal and shared CRM',
    tier: 'enterprise',
    sourceRoute: '/proposal',
  });
  assert.equal(ent.success, true);

  const govWithTier = inquiryPayloadSchema.safeParse({
    kind: 'government_proposal',
    organization: 'Town of Sample Creek',
    name: 'Pat Rivera',
    email: 'clerk@samplecreek.org',
    service: 'municipal-websites',
    scope: 'Migrate council agendas and streamline staff publishing roles.',
    tier: 'growth',
  });
  assert.equal(govWithTier.success, false);

  const timeOnly = inquiryPayloadSchema.safeParse({
    kind: 'government_proposal',
    organization: 'Town of Sample Creek',
    name: 'Pat Rivera',
    email: 'clerk@samplecreek.org',
    service: 'municipal-websites',
    scope: 'Migrate council agendas and streamline staff publishing roles.',
    deadlineTime: '14:00',
  });
  assert.equal(timeOnly.success, false);

  const timeAndDateOnly = inquiryPayloadSchema.safeParse({
    kind: 'government_proposal',
    organization: 'Town of Sample Creek',
    name: 'Pat Rivera',
    email: 'clerk@samplecreek.org',
    service: 'municipal-websites',
    scope: 'Migrate council agendas and streamline staff publishing roles.',
    deadline: '2027-02-15',
    deadlineTime: '14:00',
  });
  assert.equal(timeAndDateOnly.success, false);

  const completeDeadline = inquiryPayloadSchema.safeParse({
    kind: 'government_proposal',
    organization: 'Town of Sample Creek',
    name: 'Pat Rivera',
    email: 'clerk@samplecreek.org',
    service: 'municipal-websites',
    scope: 'Migrate council agendas and streamline staff publishing roles.',
    deadline: '2027-02-15',
    deadlineTime: '14:00',
    deadlineTimezone: 'ET',
  });
  assert.equal(completeDeadline.success, true);
});

