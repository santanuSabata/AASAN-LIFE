import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, getDoc, onSnapshot, query, where } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import { DEFAULT_CMS_PAGES, DEFAULT_CMS_SETTINGS } from '../data/defaultCmsContent';
import {
  grantAdminRole,
  resetCmsPageInFirestore,
  revokeAdminRole,
  saveCmsPage,
  saveCmsSettings,
} from '../services/cmsService';
import type {
  AdminUserDoc,
  CmsPageDoc,
  CmsPageId,
  CmsSettingsDoc,
} from '../types/cms';

interface CmsContextValue {
  pages: Record<CmsPageId, CmsPageDoc>;
  settings: CmsSettingsDoc;
  getPage: (pageId: CmsPageId) => CmsPageDoc;
  cmsLoaded: boolean;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isBootstrappedAdmin: boolean;
  admins: AdminUserDoc[];
  signIn: () => Promise<User>;
  signOut: () => Promise<void>;
  savePage: (page: CmsPageDoc) => Promise<void>;
  resetPage: (pageId: CmsPageId) => Promise<void>;
  saveSettings: (nextSettings: CmsSettingsDoc) => Promise<void>;
  addAdmin: (targetUid: string, targetEmail: string) => Promise<void>;
  removeAdmin: (targetUid: string) => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [savedPages, setSavedPages] = useState<Partial<Record<CmsPageId, CmsPageDoc>>>({});
  const [savedSettings, setSavedSettings] = useState<CmsSettingsDoc | null>(null);
  const [cmsLoaded, setCmsLoaded] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [admins, setAdmins] = useState<AdminUserDoc[]>([]);

  const isBootstrappedAdmin = Boolean(
    user && user.emailVerified && user.email === BOOTSTRAPPED_ADMIN_EMAIL
  );

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser || !nextUser.emailVerified) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  // Realtime subscription to public CMS pages
  useEffect(() => {
    const pagesQuery = query(
      collection(db, 'cms_pages'),
      where('isPublic', '==', true)
    );
    const unsubPages = onSnapshot(
      pagesQuery,
      (snapshot) => {
        const next: Partial<Record<CmsPageId, CmsPageDoc>> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as CmsPageDoc;
          if (data && data.pageId && Array.isArray(data.sections)) {
            next[data.pageId] = {
              ...data,
              sections: [...data.sections].sort((a, b) => a.order - b.order),
            };
          }
        });
        setSavedPages(next);
        setCmsLoaded(true);
      },
      (error) => {
        console.error('CMS pages snapshot error:', error);
        setCmsLoaded(true);
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'cms_settings', 'site-config'),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as CmsSettingsDoc;
          setSavedSettings({ ...DEFAULT_CMS_SETTINGS, ...data });
        } else {
          setSavedSettings(null);
        }
      },
      (error) => {
        console.error('CMS settings snapshot error:', error);
      }
    );

    return () => {
      unsubPages();
      unsubSettings();
    };
  }, []);

  // Realtime subscription to /admins collection strictly for bootstrapped owner
  useEffect(() => {
    if (!authReady || !isBootstrappedAdmin) {
      setAdmins([]);
      return;
    }

    const adminsQuery = query(
      collection(db, 'admins'),
      where('role', '==', 'admin')
    );

    const unsubAdmins = onSnapshot(
      adminsQuery,
      (snapshot) => {
        const list: AdminUserDoc[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as AdminUserDoc;
          if (data?.uid) list.push(data);
        });
        setAdmins(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'admins');
      }
    );

    return () => unsubAdmins();
  }, [authReady, isBootstrappedAdmin]);

  const pages = useMemo<Record<CmsPageId, CmsPageDoc>>(() => {
    const merged = {} as Record<CmsPageId, CmsPageDoc>;
    (Object.keys(DEFAULT_CMS_PAGES) as CmsPageId[]).forEach((pageId) => {
      const saved = savedPages[pageId];
      if (!saved) {
        merged[pageId] = DEFAULT_CMS_PAGES[pageId];
        return;
      }

      if (pageId === 'home') {
        const updatedSections = [...saved.sections];
        let changed = false;

        if (!updatedSections.some((s) => s.type === 'need-help')) {
          const defaultNeedHelp = DEFAULT_CMS_PAGES.home.sections.find(
            (s) => s.type === 'need-help'
          );
          if (defaultNeedHelp) {
            const insertIdx = Math.min(2, updatedSections.length);
            updatedSections.splice(insertIdx, 0, structuredClone(defaultNeedHelp));
            changed = true;
          }
        }

        if (!updatedSections.some((s) => s.type === 'internship-modal')) {
          const defaultModal = DEFAULT_CMS_PAGES.home.sections.find(
            (s) => s.type === 'internship-modal'
          );
          if (defaultModal) {
            updatedSections.push(structuredClone(defaultModal));
            changed = true;
          }
        }

        if (changed) {
          merged[pageId] = {
            ...saved,
            sections: updatedSections.map((sec, idx) => ({ ...sec, order: idx })),
          };
          return;
        }
      }

      merged[pageId] = saved;
    });
    return merged;
  }, [savedPages]);

  const settings = useMemo<CmsSettingsDoc>(
    () => savedSettings ?? DEFAULT_CMS_SETTINGS,
    [savedSettings]
  );

  const getPage = (pageId: CmsPageId): CmsPageDoc => {
    return pages[pageId] ?? DEFAULT_CMS_PAGES[pageId];
  };

  const savePage = async (page: CmsPageDoc) => {
    if (!user || !isAdmin) {
      throw new Error('Administrator sign-in is required to save changes.');
    }
    await saveCmsPage(page, user.uid);
  };

  const resetPage = async (pageId: CmsPageId) => {
    if (!user || !isAdmin) {
      throw new Error('Administrator sign-in is required to reset pages.');
    }
    await resetCmsPageInFirestore(pageId);
  };

  const saveSettings = async (nextSettings: CmsSettingsDoc) => {
    if (!user || !isAdmin) {
      throw new Error('Administrator sign-in is required to save site settings.');
    }
    await saveCmsSettings(nextSettings, user.uid);
  };

  const addAdmin = async (targetUid: string, targetEmail: string) => {
    if (!user || !isAdmin) {
      throw new Error('Administrator sign-in is required.');
    }
    await grantAdminRole(targetUid, targetEmail, user.uid);
  };

  const removeAdmin = async (targetUid: string) => {
    if (!user || !isAdmin) {
      throw new Error('Administrator sign-in is required.');
    }
    await revokeAdminRole(targetUid);
  };

  return (
    <CmsContext.Provider
      value={{
        pages,
        settings,
        getPage,
        cmsLoaded,
        user,
        authReady,
        isAdmin,
        isBootstrappedAdmin,
        admins,
        signIn: signInWithGoogle,
        signOut: signOutUser,
        savePage,
        resetPage,
        saveSettings,
        addAdmin,
        removeAdmin,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
};

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return ctx;
}
