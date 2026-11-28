import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { unresolveCmsMediaUrl } from './firestoreMediaService';
import {
  CMS_CONSTRAINTS,
  type CmsPageDoc,
  type CmsPageId,
  type CmsSection,
  type CmsSettingsDoc,
} from '../types/cms';

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeSlug(value: string, maxLen: number): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLen);
  return cleaned || 'section';
}

function sanitizePlainValue(val: unknown): unknown {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') {
    return unresolveCmsMediaUrl(val);
  }
  if (typeof val === 'number' || typeof val === 'boolean') {
    return val;
  }
  if (Array.isArray(val)) {
    return val.map((item) => sanitizePlainValue(item));
  }
  if (typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = sanitizePlainValue(v);
      }
    }
    return out;
  }
  return String(val);
}

function sanitizeSections(sections: CmsSection[]): CmsSection[] {
  return sections.slice(0, CMS_CONSTRAINTS.maxSections).map((sec, index) => ({
    id: sanitizeSlug(sec.id || `section-${index + 1}`, CMS_CONSTRAINTS.section.id),
    type: sec.type,
    label: clampString(sec.label || `Section ${index + 1}`, CMS_CONSTRAINTS.section.label),
    visible: Boolean(sec.visible),
    order: index,
    data: (sanitizePlainValue(sec.data || {}) as Record<string, unknown>) || {},
  }));
}

export async function saveCmsPage(page: CmsPageDoc, uid: string): Promise<void> {
  if (!CMS_CONSTRAINTS.slugPattern.test(page.pageId)) {
    throw new Error(`Invalid pageId "${page.pageId}"`);
  }
  if (!CMS_CONSTRAINTS.idPattern.test(uid)) {
    throw new Error('Invalid administrator UID');
  }

  const path = `cms_pages/${page.pageId}`;
  const payload = {
    pageId: page.pageId,
    title: clampString(page.title, CMS_CONSTRAINTS.page.title),
    metaDescription: clampString(page.metaDescription, CMS_CONSTRAINTS.page.metaDescription),
    metaKeywords: clampString(page.metaKeywords, CMS_CONSTRAINTS.page.metaKeywords),
    isPublic: true,
    sections: sanitizeSections(page.sections),
    updatedAt: serverTimestamp(),
    updatedBy: uid.slice(0, CMS_CONSTRAINTS.page.updatedBy),
  };

  try {
    await setDoc(doc(db, 'cms_pages', page.pageId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetCmsPageInFirestore(pageId: CmsPageId): Promise<void> {
  const path = `cms_pages/${pageId}`;
  try {
    await deleteDoc(doc(db, 'cms_pages', pageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCmsSettings(
  settings: CmsSettingsDoc,
  uid: string
): Promise<void> {
  if (!CMS_CONSTRAINTS.idPattern.test(uid)) {
    throw new Error('Invalid administrator UID');
  }

  const path = 'cms_settings/site-config';
  const payload = {
    settingId: 'site-config',
    isPublic: true,
    companyName: clampString(settings.companyName, CMS_CONSTRAINTS.settings.companyName),
    tagline: clampString(settings.tagline, CMS_CONSTRAINTS.settings.tagline),
    shortDescription: clampString(
      settings.shortDescription,
      CMS_CONSTRAINTS.settings.shortDescription
    ),
    phoneDisplay: clampString(settings.phoneDisplay, CMS_CONSTRAINTS.settings.phoneDisplay),
    whatsappDisplay: clampString(
      settings.whatsappDisplay,
      CMS_CONSTRAINTS.settings.whatsappDisplay
    ),
    whatsappDigits: clampString(settings.whatsappDigits, CMS_CONSTRAINTS.settings.whatsappDigits),
    emailDisplay: clampString(settings.emailDisplay, CMS_CONSTRAINTS.settings.emailDisplay),
    addressDisplay: clampString(settings.addressDisplay, CMS_CONSTRAINTS.settings.addressDisplay),
    linkedinUrl: clampString(settings.linkedinUrl, CMS_CONSTRAINTS.settings.linkedinUrl),
    instagramUrl: clampString(settings.instagramUrl, CMS_CONSTRAINTS.settings.instagramUrl),
    facebookUrl: clampString(settings.facebookUrl, CMS_CONSTRAINTS.settings.facebookUrl),
    copyrightText: clampString(settings.copyrightText, CMS_CONSTRAINTS.settings.copyrightText),
    topBarOfferText: clampString(
      settings.topBarOfferText,
      CMS_CONSTRAINTS.settings.topBarOfferText
    ),
    navbarCtaLabel: clampString(settings.navbarCtaLabel, CMS_CONSTRAINTS.settings.navbarCtaLabel),
    updatedAt: serverTimestamp(),
    updatedBy: uid.slice(0, CMS_CONSTRAINTS.settings.updatedBy),
  };

  try {
    await setDoc(doc(db, 'cms_settings', 'site-config'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function grantAdminRole(
  targetUid: string,
  targetEmail: string,
  grantedByUid: string
): Promise<void> {
  const cleanUid = targetUid.trim();
  const cleanEmail = clampString(targetEmail, CMS_CONSTRAINTS.admin.email);
  if (!CMS_CONSTRAINTS.idPattern.test(cleanUid) || cleanUid.length > CMS_CONSTRAINTS.admin.uid) {
    throw new Error('User UID must contain only letters, numbers, hyphens, or underscores.');
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }

  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: cleanEmail,
      role: 'admin',
      createdAt: serverTimestamp(),
      createdBy: grantedByUid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function revokeAdminRole(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
