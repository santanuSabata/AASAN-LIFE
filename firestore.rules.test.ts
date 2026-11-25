/**
 * Phase 0 — Payload-First Security TDD Test Suite for Firestore Rules
 * Verifies that all 12 "Dirty Dozen" adversarial payloads return PERMISSION_DENIED
 * and authorized admin operations succeed.
 *
 * Run against the Firestore Emulator with @firebase/rules-unit-testing when testing locally.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  actor: 'unauthenticated' | 'regularUser' | 'spoofedUnverifiedAdmin' | 'admin';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_SECURITY_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated write to cms_pages is denied',
    actor: 'unauthenticated',
    operation: 'create',
    path: 'cms_pages/home',
    payload: {
      pageId: 'home',
      title: 'Hacked',
      metaDescription: 'Hacked',
      metaKeywords: 'hack',
      isPublic: true,
      sections: [],
      updatedBy: 'anon',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-admin authenticated user cannot write cms_pages',
    actor: 'regularUser',
    operation: 'update',
    path: 'cms_pages/home',
    payload: {
      pageId: 'home',
      title: 'Unauthorized Edit',
      metaDescription: 'Desc',
      metaKeywords: 'kw',
      isPublic: true,
      sections: [],
      updatedBy: 'regular-user-uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified admin email spoof is denied',
    actor: 'spoofedUnverifiedAdmin',
    operation: 'update',
    path: 'cms_pages/home',
    payload: {
      pageId: 'home',
      title: 'Spoofed Edit',
      metaDescription: 'Desc',
      metaKeywords: 'kw',
      isPublic: true,
      sections: [],
      updatedBy: 'spoof-uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Regular user cannot self-assign admin role in /admins',
    actor: 'regularUser',
    operation: 'create',
    path: 'admins/regular-user-uid',
    payload: {
      uid: 'regular-user-uid',
      email: 'attacker@example.com',
      role: 'admin',
      createdBy: 'regular-user-uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow ghost field on cms_pages is rejected',
    actor: 'admin',
    operation: 'create',
    path: 'cms_pages/home',
    payload: {
      pageId: 'home',
      title: 'Home',
      metaDescription: 'Desc',
      metaKeywords: 'kw',
      isPublic: true,
      sections: [],
      updatedBy: 'admin-uid',
      isVerified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Invalid document ID characters are rejected',
    actor: 'admin',
    operation: 'create',
    path: 'cms_pages/INVALID$ID!!',
    payload: {
      pageId: 'INVALID$ID!!',
      title: 'Bad ID',
      metaDescription: 'Desc',
      metaKeywords: 'kw',
      isPublic: true,
      sections: [],
      updatedBy: 'admin-uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Identity spoofing in updatedBy is rejected',
    actor: 'admin',
    operation: 'update',
    path: 'cms_pages/home',
    payload: {
      pageId: 'home',
      title: 'Home',
      metaDescription: 'Desc',
      metaKeywords: 'kw',
      isPublic: true,
      sections: [],
      updatedBy: 'someone-else-uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client-forged updatedAt timestamp is rejected',
    actor: 'admin',
    operation: 'update',
    path: 'cms_pages/home',
    payload: {
      pageId: 'home',
      title: 'Home',
      metaDescription: 'Desc',
      metaKeywords: 'kw',
      isPublic: true,
      sections: [],
      updatedAt: '2020-01-01T00:00:00Z',
      updatedBy: 'admin-uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized companyName value poisoning is rejected',
    actor: 'admin',
    operation: 'update',
    path: 'cms_settings/site-config',
    payload: {
      settingId: 'site-config',
      isPublic: true,
      companyName: 'A'.repeat(250),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Sections array exceeding 30 items is rejected',
    actor: 'admin',
    operation: 'update',
    path: 'cms_pages/home',
    payload: {
      pageId: 'home',
      title: 'Home',
      metaDescription: 'Desc',
      metaKeywords: 'kw',
      isPublic: true,
      sections: Array.from({ length: 35 }, (_, i) => ({
        id: `sec-${i}`,
        type: 'custom',
        label: `Section ${i}`,
        visible: true,
        order: i,
        data: {},
      })),
      updatedBy: 'admin-uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Non-admin cannot read another user record in /admins',
    actor: 'regularUser',
    operation: 'get',
    path: 'admins/other-admin-uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Mutating immutable pageId on update is rejected',
    actor: 'admin',
    operation: 'update',
    path: 'cms_pages/home',
    payload: {
      pageId: 'about-us',
      title: 'Home',
      metaDescription: 'Desc',
      metaKeywords: 'kw',
      isPublic: true,
      sections: [],
      updatedBy: 'admin-uid',
    },
    expected: 'PERMISSION_DENIED',
  },
];
