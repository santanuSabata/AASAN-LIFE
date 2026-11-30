import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Layers,
  Loader2,
  LogOut,
  Menu,
  PanelTop,
  Plus,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  Shield,
  ShieldAlert,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { AppLink } from '../context/RouterContext';
import { BrandLogo } from '../components/BrandLogo';
import { SectionEditorForm } from '../components/admin/SectionEditorForm';
import { PaymentHistoryPanel } from '../components/admin/PaymentHistoryPanel';
import {
  DEFAULT_PAYMENT_PLANS_DATA,
  type PaymentPlanItem,
} from '../components/PaymentPlansSection';
import { DEFAULT_NEED_HELP_DATA } from '../data/defaultCmsContent';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../firebase';
import {
  CMS_CONSTRAINTS,
  PAGE_REGISTRY,
  type CmsPageDoc,
  type CmsPageId,
  type CmsSection,
  type CmsSettingsDoc,
} from '../types/cms';

type AdminView =
  | { kind: 'page'; pageId: CmsPageId }
  | { kind: 'payments' }
  | { kind: 'settings' }
  | { kind: 'admins' };

const INPUT_CLASS =
  'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-[#0A2055] placeholder:text-slate-400 focus:outline-none focus:border-[#1455D9] focus:ring-2 focus:ring-[#1455D9]/15 transition-all';

export const AdminPage: React.FC = () => {
  const {
    pages,
    settings,
    getPage,
    user,
    authReady,
    isAdmin,
    isBootstrappedAdmin,
    admins,
    signIn,
    signOut,
    savePage,
    resetPage,
    saveSettings,
    addAdmin,
    removeAdmin,
  } = useCms();

  const [activeView, setActiveView] = useState<AdminView>({ kind: 'page', pageId: 'home' });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Page draft state
  const [draftPage, setDraftPage] = useState<CmsPageDoc>(() => structuredClone(getPage('home')));
  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    () => getPage('home').sections[0]?.id ?? ''
  );
  const [isPageDirty, setIsPageDirty] = useState(false);
  const [seoExpanded, setSeoExpanded] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [isSavingPage, setIsSavingPage] = useState(false);
  const [addSectionMenuOpen, setAddSectionMenuOpen] = useState(false);

  // Global settings draft state
  const [draftSettings, setDraftSettings] = useState<CmsSettingsDoc>(() => ({ ...settings }));
  const [isSettingsDirty, setIsSettingsDirty] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Admin management state
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [isAddingAdmin, setIsAddingAdmin] = useState(false);

  // Auth action state
  const [signingIn, setSigningIn] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  // Payment History view controls
  const [paymentCount, setPaymentCount] = useState<number | null>(null);
  const [paymentRecordTrigger, setPaymentRecordTrigger] = useState(0);
  const [paymentSyncTrigger, setPaymentSyncTrigger] = useState(0);

  // Sync draftPage when live page changes and user hasn't made local edits
  useEffect(() => {
    if (activeView.kind !== 'page') return;
    if (!isPageDirty) {
      const live = structuredClone(getPage(activeView.pageId));
      setDraftPage(live);
      setSelectedSectionId((prev) =>
        live.sections.some((s) => s.id === prev) ? prev : (live.sections[0]?.id ?? '')
      );
    }
  }, [pages, activeView, isPageDirty]);

  // Sync draftSettings when live settings change and user hasn't edited locally
  useEffect(() => {
    if (!isSettingsDirty) {
      setDraftSettings({ ...settings });
    }
  }, [settings, isSettingsDirty]);

  const selectPageView = (pageId: CmsPageId, focusSectionType?: string) => {
    const live = structuredClone(getPage(pageId));
    setActiveView({ kind: 'page', pageId });
    setDraftPage(live);
    const matched = focusSectionType
      ? live.sections.find((s) => s.type === focusSectionType)
      : undefined;
    setSelectedSectionId(matched?.id ?? live.sections[0]?.id ?? '');
    setIsPageDirty(false);
    setConfirmReset(false);
    setSidebarOpen(false);
  };

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signIn();
      toast.success('Signed in successfully');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete sign-in.';
      toast.error(msg);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out');
    } catch {
      toast.error('Unable to sign out right now.');
    }
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      toast.success('UID copied to clipboard');
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      toast.error('Could not copy UID.');
    }
  };

  // Section manipulation helpers
  const updateSections = (updater: (sections: CmsSection[]) => CmsSection[]) => {
    setDraftPage((prev) => {
      const next = updater([...prev.sections]).map((sec, idx) => ({
        ...sec,
        order: idx,
      }));
      return { ...prev, sections: next };
    });
    setIsPageDirty(true);
  };

  const handleMoveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draftPage.sections.length) return;
    updateSections((list) => {
      const copy = [...list];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handleToggleSectionVisibility = (sectionId: string) => {
    updateSections((list) =>
      list.map((sec) => (sec.id === sectionId ? { ...sec, visible: !sec.visible } : sec))
    );
  };

  const handleUpdateSection = (updated: CmsSection) => {
    updateSections((list) => list.map((sec) => (sec.id === updated.id ? updated : sec)));
  };

  const handleAddCustomSection = () => {
    if (draftPage.sections.length >= CMS_CONSTRAINTS.maxSections) {
      toast.error(`Maximum of ${CMS_CONSTRAINTS.maxSections} sections reached on this page.`);
      return;
    }
    const newId = `custom-${Date.now().toString(36)}`;
    const newSection: CmsSection = {
      id: newId,
      type: 'custom-block',
      label: 'Custom Content Block',
      visible: true,
      order: draftPage.sections.length,
      data: {
        eyebrow: 'Announcement',
        title: 'New Section Heading',
        theme: 'light',
        paragraphs: [
          'Write your custom announcement, policy update, or programme details here.',
        ],
        ctaLabel: 'Enquire Now',
        ctaTo: '/contact-us',
      },
    };
    updateSections((list) => [...list, newSection]);
    setSelectedSectionId(newId);
    setAddSectionMenuOpen(false);
    toast.success('Custom section added. Remember to Save & Publish.');
  };

  const handleAddNeedHelpSection = () => {
    if (draftPage.sections.length >= CMS_CONSTRAINTS.maxSections) {
      toast.error(`Maximum of ${CMS_CONSTRAINTS.maxSections} sections reached on this page.`);
      return;
    }
    const newId = `need-help-${Date.now().toString(36)}`;
    const newSection: CmsSection = {
      id: newId,
      type: 'need-help',
      label: 'Need Help? (3-Step Callback Form)',
      visible: true,
      order: draftPage.sections.length,
      data: structuredClone(DEFAULT_NEED_HELP_DATA),
    };
    updateSections((list) => [...list, newSection]);
    setSelectedSectionId(newId);
    setAddSectionMenuOpen(false);
    toast.success('Need Help section added. Remember to Save & Publish.');
  };

  const handleAddPaymentPlansSection = () => {
    if (draftPage.sections.length >= CMS_CONSTRAINTS.maxSections) {
      toast.error(`Maximum of ${CMS_CONSTRAINTS.maxSections} sections reached on this page.`);
      return;
    }
    const newId = `payment-plans-${Date.now().toString(36)}`;
    const newSection: CmsSection = {
      id: newId,
      type: 'payment-plans',
      label: 'Programme Fee Structure & Razorpay',
      visible: true,
      order: draftPage.sections.length,
      data: structuredClone(DEFAULT_PAYMENT_PLANS_DATA) as unknown as Record<string, unknown>,
    };
    updateSections((list) => [...list, newSection]);
    setSelectedSectionId(newId);
    setAddSectionMenuOpen(false);
    toast.success('Fee Payment section added. Remember to Save & Publish.');
  };

  const handleDeleteCustomSection = (sectionId: string) => {
    const remaining = draftPage.sections.filter((s) => s.id !== sectionId);
    updateSections(() => remaining);
    if (selectedSectionId === sectionId) {
      setSelectedSectionId(remaining[0]?.id ?? '');
    }
  };

  const handleSavePage = async () => {
    setIsSavingPage(true);
    try {
      await savePage(draftPage);
      setIsPageDirty(false);
      toast.success('Page saved and published live');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save page.';
      toast.error(msg);
    } finally {
      setIsSavingPage(false);
    }
  };

  const handleConfirmResetPage = async () => {
    if (activeView.kind !== 'page') return;
    setIsSavingPage(true);
    try {
      await resetPage(activeView.pageId);
      setIsPageDirty(false);
      setConfirmReset(false);
      toast.success('Page restored to default content');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reset page.';
      toast.error(msg);
    } finally {
      setIsSavingPage(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await saveSettings(draftSettings);
      setIsSettingsDirty(false);
      toast.success('Site settings saved and published live');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save settings.';
      toast.error(msg);
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleAddAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) {
      toast.error('Please enter both Firebase UID and Email.');
      return;
    }
    setIsAddingAdmin(true);
    try {
      await addAdmin(newAdminUid.trim(), newAdminEmail.trim());
      setNewAdminUid('');
      setNewAdminEmail('');
      toast.success('Admin access granted');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add admin.';
      toast.error(msg);
    } finally {
      setIsAddingAdmin(false);
    }
  };

  const handleRevokeAdmin = async (uid: string) => {
    try {
      await removeAdmin(uid);
      toast.success('Admin access revoked');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to revoke admin.';
      toast.error(msg);
    }
  };

  const selectedSection = useMemo(
    () => draftPage.sections.find((s) => s.id === selectedSectionId) ?? draftPage.sections[0] ?? null,
    [draftPage.sections, selectedSectionId]
  );

  const selectedSectionIndex = useMemo(
    () => (selectedSection ? draftPage.sections.findIndex((s) => s.id === selectedSection.id) : -1),
    [draftPage.sections, selectedSection]
  );

  const activeRegistryEntry = useMemo(
    () =>
      activeView.kind === 'page'
        ? PAGE_REGISTRY.find((p) => p.pageId === activeView.pageId)
        : undefined,
    [activeView]
  );

  const groupedPages = useMemo(() => {
    const groups: Array<'Core Pages' | 'Resources' | 'Legal'> = [
      'Core Pages',
      'Resources',
      'Legal',
    ];
    return groups.map((group) => ({
      group,
      items: PAGE_REGISTRY.filter((p) => p.group === group),
    }));
  }, []);

  const configuredPaymentPlans = useMemo<PaymentPlanItem[]>(() => {
    const paymentPage = pages.payment;
    const planSection = paymentPage?.sections.find((s) => s.type === 'payment-plans');
    const plans = planSection?.data?.plans;
    return Array.isArray(plans) && plans.length > 0
      ? (plans as PaymentPlanItem[])
      : DEFAULT_PAYMENT_PLANS_DATA.plans;
  }, [pages]);

  /* ── 1. Auth Loading Gate ── */
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 px-5 py-3.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-[#0A2055] shadow-xs">
          <Loader2 className="w-4 h-4 animate-spin text-[#1455D9]" aria-hidden="true" />
          <span>Verifying administrator session...</span>
        </div>
      </div>
    );
  }

  /* ── 2. Sign-In Gate ── */
  if (!user) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="space-y-4">
            <BrandLogo variant="dark" />
            <div className="pt-2 border-t border-slate-100">
              <h1 className="text-xl font-bold text-[#0A2055] tracking-tight">
                Website Content Admin Panel
              </h1>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Sign in with your authorized Google account to edit page copy, toggle section
                visibility, and reorder sections across all pages.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-[#0A2055] hover:bg-[#1455D9] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {signingIn ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 text-[#E4B052]" aria-hidden="true" />
                <span>Sign in with Google</span>
              </>
            )}
          </button>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <AppLink
              to="/"
              className="inline-flex items-center gap-1.5 font-semibold text-[#1455D9] hover:text-[#0A2055]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return to Website</span>
            </AppLink>
            <span>Protected by Firebase Auth</span>
          </div>
        </div>
      </div>
    );
  }

  /* ── 3. Unauthorized Gate ── */
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-red-600" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#0A2055]">Administrator Access Required</h1>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Your account (<strong>{user.email}</strong>) is signed in, but does not have
                administrator privileges for this website yet.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <p className="text-xs font-semibold text-slate-600">
              Share your User UID with the site owner to request access:
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-mono text-[#0A2055] truncate">
                {user.uid}
              </code>
              <button
                type="button"
                onClick={handleCopyUid}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A2055] cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedUid ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUid ? 'Copied' : 'Copy UID'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <AppLink
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A2055]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </AppLink>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0A2055] hover:bg-[#1455D9] text-white text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── 4. Full Admin CMS Workspace ── */
  const visibleCount = draftPage.sections.filter((s) => s.visible).length;
  const hiddenCount = draftPage.sections.length - visibleCount;

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-slate-200">
      {/* Sidebar Brand Header */}
      <div className="px-4 h-15 flex items-center justify-between border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#0A2055] text-[#E4B052] flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#0A2055] leading-tight truncate">CMS Admin</p>
            <p className="text-[11px] text-slate-500 truncate">AASAN BIMA EDUCATION</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groupedPages.map(({ group, items }) => (
          <div key={group} className="space-y-1">
            <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group}
            </p>
            {items.map((entry) => {
              const isSelected =
                activeView.kind === 'page' && activeView.pageId === entry.pageId;
              const livePage = pages[entry.pageId];
              const vCount = livePage.sections.filter((s) => s.visible).length;
              const tCount = livePage.sections.length;

              return (
                <button
                  key={entry.pageId}
                  type="button"
                  onClick={() => selectPageView(entry.pageId)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0A2055] text-white font-semibold'
                      : 'text-slate-700 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <FileText
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-[#E4B052]' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{entry.label}</span>
                  </span>
                  <span
                    className={`text-[11px] font-semibold tabular-nums shrink-0 ${
                      isSelected ? 'text-white/80' : 'text-slate-400'
                    }`}
                  >
                    {vCount}/{tCount}
                  </span>
                </button>
              );
            })}
          </div>
        ))}

        {/* Configuration Section */}
        <div className="pt-3 border-t border-slate-200 space-y-1">
          <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Configuration
          </p>
          <button
            type="button"
            onClick={() => selectPageView('home', 'internship-modal')}
            className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
              activeView.kind === 'page' &&
              activeView.pageId === 'home' &&
              selectedSection?.type === 'internship-modal'
                ? 'bg-[#0A2055] text-white font-semibold'
                : 'text-slate-700 hover:bg-slate-100 font-medium'
            }`}
          >
            <PanelTop
              className={`w-4 h-4 shrink-0 ${
                activeView.kind === 'page' &&
                activeView.pageId === 'home' &&
                selectedSection?.type === 'internship-modal'
                  ? 'text-[#E4B052]'
                  : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">InternshipModal</span>
          </button>

          <button
            type="button"
            onClick={() => selectPageView('payment', 'payment-plans')}
            className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
              activeView.kind === 'page' &&
              activeView.pageId === 'payment' &&
              selectedSection?.type === 'payment-plans'
                ? 'bg-[#0A2055] text-white font-semibold'
                : 'text-slate-700 hover:bg-slate-100 font-medium'
            }`}
          >
            <CreditCard
              className={`w-4 h-4 shrink-0 ${
                activeView.kind === 'page' &&
                activeView.pageId === 'payment' &&
                selectedSection?.type === 'payment-plans'
                  ? 'text-[#E4B052]'
                  : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">Fee Payment &amp; Razorpay</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView({ kind: 'payments' });
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
              activeView.kind === 'payments'
                ? 'bg-[#0A2055] text-white font-semibold'
                : 'text-slate-700 hover:bg-slate-100 font-medium'
            }`}
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <ReceiptText
                className={`w-4 h-4 shrink-0 ${
                  activeView.kind === 'payments' ? 'text-[#E4B052]' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">Payment History</span>
            </span>
            {paymentCount !== null && (
              <span
                className={`text-[11px] font-semibold tabular-nums shrink-0 ${
                  activeView.kind === 'payments' ? 'text-white/80' : 'text-slate-400'
                }`}
              >
                {paymentCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView({ kind: 'settings' });
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
              activeView.kind === 'settings'
                ? 'bg-[#0A2055] text-white font-semibold'
                : 'text-slate-700 hover:bg-slate-100 font-medium'
            }`}
          >
            <Settings
              className={`w-4 h-4 shrink-0 ${
                activeView.kind === 'settings' ? 'text-[#E4B052]' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">Global Site Settings</span>
          </button>

          {isBootstrappedAdmin && (
            <button
              type="button"
              onClick={() => {
                setActiveView({ kind: 'admins' });
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                activeView.kind === 'admins'
                  ? 'bg-[#0A2055] text-white font-semibold'
                  : 'text-slate-700 hover:bg-slate-100 font-medium'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Shield
                  className={`w-4 h-4 shrink-0 ${
                    activeView.kind === 'admins' ? 'text-[#E4B052]' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">Admin Access</span>
              </span>
              <span
                className={`text-[11px] font-semibold tabular-nums ${
                  activeView.kind === 'admins' ? 'text-white/80' : 'text-slate-400'
                }`}
              >
                {admins.length + 1}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom User & Live Site Footer */}
      <div className="p-3 border-t border-slate-200 space-y-2 shrink-0 bg-slate-50/70">
        <AppLink
          to="/"
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A2055] transition-colors"
        >
          <Globe className="w-3.5 h-3.5 text-[#1455D9]" aria-hidden="true" />
          <span>View Live Website</span>
        </AppLink>

        <div className="flex items-center justify-between gap-2 px-1 pt-1">
          <p className="text-xs text-slate-600 truncate" title={user.email ?? ''}>
            {user.email}
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#0A2055] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-66 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Action Bar */}
        <header className="sticky top-0 z-30 h-15 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-[#0A2055] hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 text-sm min-w-0">
              <span className="text-slate-400 font-medium hidden sm:inline">Admin</span>
              <ChevronRight className="w-4 h-4 text-slate-300 hidden sm:inline shrink-0" />
              {activeView.kind === 'page' && activeRegistryEntry ? (
                <>
                  <span className="text-slate-400 font-medium hidden sm:inline">Pages</span>
                  <ChevronRight className="w-4 h-4 text-slate-300 hidden sm:inline shrink-0" />
                  <h1 className="font-bold text-[#0A2055] truncate">
                    {activeRegistryEntry.label}
                  </h1>
                  {isPageDirty && (
                    <span className="ml-2 text-xs font-semibold text-amber-700 whitespace-nowrap">
                      Unsaved changes
                    </span>
                  )}
                </>
              ) : activeView.kind === 'payments' ? (
                <h1 className="font-bold text-[#0A2055] truncate">Payment History</h1>
              ) : activeView.kind === 'settings' ? (
                <>
                  <h1 className="font-bold text-[#0A2055] truncate">Global Site Settings</h1>
                  {isSettingsDirty && (
                    <span className="ml-2 text-xs font-semibold text-amber-700 whitespace-nowrap">
                      Unsaved changes
                    </span>
                  )}
                </>
              ) : (
                <h1 className="font-bold text-[#0A2055] truncate">Admin Access</h1>
              )}
            </div>
          </div>

          {/* Right Action Controls */}
          {activeView.kind === 'payments' && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPaymentSyncTrigger((n) => n + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A2055] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#1455D9]" aria-hidden="true" />
                <span className="hidden sm:inline">Sync Razorpay</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentRecordTrigger((n) => n + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1455D9] hover:bg-[#0A2055] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Record Payment</span>
              </button>
            </div>
          )}

          {activeView.kind === 'page' && activeRegistryEntry && (
            <div className="flex items-center gap-2 shrink-0">
              <AppLink
                to={activeRegistryEntry.route}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A2055] transition-colors whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Preview Page</span>
              </AppLink>

              <button
                type="button"
                onClick={() => setConfirmReset((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden md:inline">Reset Default</span>
              </button>

              <button
                type="button"
                onClick={handleSavePage}
                disabled={isSavingPage}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1455D9] hover:bg-[#0A2055] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isSavingPage ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{isSavingPage ? 'Publishing...' : 'Save & Publish'}</span>
              </button>
            </div>
          )}
        </header>

        {/* Inline Reset Confirmation Bar (no browser confirm dialogs) */}
        {activeView.kind === 'page' && confirmReset && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-amber-900 font-medium">
              Restore <strong>{activeRegistryEntry?.label}</strong> to its original default
              content and section order? Your custom edits on this page will be removed.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-md border border-amber-300 bg-white text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmResetPage}
                disabled={isSavingPage}
                className="px-3 py-1.5 rounded-md bg-amber-700 hover:bg-amber-800 text-xs font-semibold text-white cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        )}

        {/* Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {/* ── VIEW A: PAGE CONTENT & SECTIONS EDITOR ── */}
          {activeView.kind === 'page' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left Column: SEO Metadata + Ordered Sections Manager */}
              <div className="xl:col-span-4 space-y-5">
                {/* Page SEO Settings (Collapsible) */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setSeoExpanded((prev) => !prev)}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0A2055]">Page SEO &amp; Title</p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[260px]">
                        {draftPage.title}
                      </p>
                    </div>
                    {seoExpanded ? (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {seoExpanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          Browser Tab Title
                        </label>
                        <input
                          type="text"
                          value={draftPage.title}
                          onChange={(e) => {
                            setDraftPage((prev) => ({ ...prev, title: e.target.value }));
                            setIsPageDirty(true);
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          Meta Description
                        </label>
                        <textarea
                          rows={3}
                          value={draftPage.metaDescription}
                          onChange={(e) => {
                            setDraftPage((prev) => ({
                              ...prev,
                              metaDescription: e.target.value,
                            }));
                            setIsPageDirty(true);
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          Meta Keywords
                        </label>
                        <input
                          type="text"
                          value={draftPage.metaKeywords}
                          onChange={(e) => {
                            setDraftPage((prev) => ({ ...prev, metaKeywords: e.target.value }));
                            setIsPageDirty(true);
                          }}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Page Sections Order & Visibility Manager */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-[#0A2055]">Page Sections</h2>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {visibleCount} visible · {hiddenCount} hidden
                      </p>
                    </div>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setAddSectionMenuOpen((prev) => !prev)}
                        aria-expanded={addSectionMenuOpen}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A2055] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add Section</span>
                        <ChevronDown className="w-3 h-3 text-slate-400" aria-hidden="true" />
                      </button>

                      {addSectionMenuOpen && (
                        <div className="absolute right-0 top-full mt-1.5 w-60 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-30">
                          <button
                            type="button"
                            onClick={handleAddPaymentPlansSection}
                            className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#0A2055] hover:bg-[#F0F5FF] hover:text-[#1455D9] transition-colors cursor-pointer"
                          >
                            Fee Structure &amp; Razorpay
                            <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                              Internship fee plans &amp; checkout links
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={handleAddNeedHelpSection}
                            className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#0A2055] hover:bg-[#F0F5FF] hover:text-[#1455D9] transition-colors cursor-pointer"
                          >
                            Need Help? (3-Step Form)
                            <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                              Blush banner with OTP &amp; stepper
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={handleAddCustomSection}
                            className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#0A2055] hover:bg-[#F0F5FF] hover:text-[#1455D9] transition-colors cursor-pointer"
                          >
                            Custom Content Block
                            <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                              Heading, paragraphs &amp; CTA
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {draftPage.sections.map((section, idx) => {
                      const isSelected = selectedSection?.id === section.id;
                      const isFirst = idx === 0;
                      const isLast = idx === draftPage.sections.length - 1;

                      return (
                        <div
                          key={section.id}
                          className={`px-3 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                            isSelected ? 'bg-[#F0F5FF]' : 'hover:bg-slate-50'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedSectionId(section.id)}
                            className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <span className="text-[11px] font-bold text-slate-400 tabular-nums w-5 shrink-0">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={`text-sm truncate ${
                                  section.visible
                                    ? isSelected
                                      ? 'font-bold text-[#1455D9]'
                                      : 'font-semibold text-[#0A2055]'
                                    : 'font-medium text-slate-400 line-through'
                                }`}
                              >
                                {section.label}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {section.visible ? 'Visible on site' : 'Hidden from visitors'}
                              </p>
                            </div>
                          </button>

                          {/* Move Up / Move Down / Show-Hide / Delete Controls */}
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={isFirst}
                              onClick={() => handleMoveSection(idx, -1)}
                              title="Move section up"
                              aria-label={`Move ${section.label} up`}
                              className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-[#0A2055] hover:border-slate-300 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              disabled={isLast}
                              onClick={() => handleMoveSection(idx, 1)}
                              title="Move section down"
                              aria-label={`Move ${section.label} down`}
                              className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-[#0A2055] hover:border-slate-300 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleSectionVisibility(section.id)}
                              title={section.visible ? 'Hide section' : 'Show section'}
                              aria-label={
                                section.visible
                                  ? `Disable ${section.label}`
                                  : `Enable ${section.label}`
                              }
                              className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                                section.visible
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'border-slate-200 bg-slate-100 text-slate-500 hover:text-[#0A2055]'
                              }`}
                            >
                              {section.visible ? (
                                <Eye className="w-3.5 h-3.5" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {(section.type === 'custom-block' ||
                              section.id.startsWith('need-help-')) && (
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomSection(section.id)}
                                title="Delete added section"
                                aria-label={`Delete ${section.label}`}
                                className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Active Section Content Editor */}
              <div className="xl:col-span-8">
                {selectedSection ? (
                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 tabular-nums">
                          Section {String(selectedSectionIndex + 1).padStart(2, '0')} of{' '}
                          {String(draftPage.sections.length).padStart(2, '0')}
                        </p>
                        <h2 className="text-lg font-bold text-[#0A2055] mt-0.5">
                          {selectedSection.label}
                        </h2>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={selectedSectionIndex <= 0}
                          onClick={() => handleMoveSection(selectedSectionIndex, -1)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-35 text-xs font-semibold text-[#0A2055] cursor-pointer whitespace-nowrap"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                          <span>Move Up</span>
                        </button>
                        <button
                          type="button"
                          disabled={
                            selectedSectionIndex < 0 ||
                            selectedSectionIndex >= draftPage.sections.length - 1
                          }
                          onClick={() => handleMoveSection(selectedSectionIndex, 1)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-35 text-xs font-semibold text-[#0A2055] cursor-pointer whitespace-nowrap"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                          <span>Move Down</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSectionVisibility(selectedSection.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                            selectedSection.visible
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {selectedSection.visible ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Visible</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hidden</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6">
                      <SectionEditorForm
                        section={selectedSection}
                        onChangeSection={handleUpdateSection}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                    Select a section from the list on the left to edit its content.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── VIEW P: RAZORPAY PAYMENT HISTORY ── */}
          {activeView.kind === 'payments' && (
            <PaymentHistoryPanel
              adminUid={user.uid}
              isBootstrappedAdmin={isBootstrappedAdmin}
              configuredPlans={configuredPaymentPlans}
              onCountChange={setPaymentCount}
              openRecordTrigger={paymentRecordTrigger}
              syncTrigger={paymentSyncTrigger}
            />
          )}

          {/* ── VIEW B: GLOBAL SITE SETTINGS ── */}
          {activeView.kind === 'settings' && (
            <form onSubmit={handleSaveSettings} className="max-w-4xl space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                <div className="pb-3 border-b border-slate-100">
                  <h2 className="text-base font-bold text-[#0A2055]">
                    Brand Identity &amp; Navigation
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Displayed across the top navigation bar, footer, and legal pages.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={draftSettings.companyName}
                      onChange={(e) => {
                        setDraftSettings((p) => ({ ...p, companyName: e.target.value }));
                        setIsSettingsDirty(true);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">Tagline</label>
                    <input
                      type="text"
                      value={draftSettings.tagline}
                      onChange={(e) => {
                        setDraftSettings((p) => ({ ...p, tagline: e.target.value }));
                        setIsSettingsDirty(true);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Top Utility Bar Highlight Text
                    </label>
                    <input
                      type="text"
                      value={draftSettings.topBarOfferText}
                      onChange={(e) => {
                        setDraftSettings((p) => ({ ...p, topBarOfferText: e.target.value }));
                        setIsSettingsDirty(true);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Navbar Primary CTA Label
                    </label>
                    <input
                      type="text"
                      value={draftSettings.navbarCtaLabel}
                      onChange={(e) => {
                        setDraftSettings((p) => ({ ...p, navbarCtaLabel: e.target.value }));
                        setIsSettingsDirty(true);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Footer Short Description
                  </label>
                  <textarea
                    rows={3}
                    value={draftSettings.shortDescription}
                    onChange={(e) => {
                      setDraftSettings((p) => ({ ...p, shortDescription: e.target.value }));
                      setIsSettingsDirty(true);
                    }}
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Footer Copyright Notice
                  </label>
                  <input
                    type="text"
                    value={draftSettings.copyrightText}
                    onChange={(e) => {
                      setDraftSettings((p) => ({ ...p, copyrightText: e.target.value }));
                      setIsSettingsDirty(true);
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                <div className="pb-3 border-b border-slate-100">
                  <h2 className="text-base font-bold text-[#0A2055]">
                    Contact Details &amp; Social Profiles
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Automatically updates the header, footer, Contact page, and FAQ support bar.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Phone Display Number
                    </label>
                    <input
                      type="text"
                      value={draftSettings.phoneDisplay}
                      onChange={(e) => {
                        setDraftSettings((p) => ({ ...p, phoneDisplay: e.target.value }));
                        setIsSettingsDirty(true);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      WhatsApp Display Number
                    </label>
                    <input
                      type="text"
                      value={draftSettings.whatsappDisplay}
                      onChange={(e) => {
                        setDraftSettings((p) => ({ ...p, whatsappDisplay: e.target.value }));
                        setIsSettingsDirty(true);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      WhatsApp Digits Only (e.g. 918306808074)
                    </label>
                    <input
                      type="text"
                      value={draftSettings.whatsappDigits}
                      onChange={(e) => {
                        setDraftSettings((p) => ({ ...p, whatsappDigits: e.target.value }));
                        setIsSettingsDirty(true);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Official Email Address
                    </label>
                    <input
                      type="email"
                      value={draftSettings.emailDisplay}
                      onChange={(e) => {
                        setDraftSettings((p) => ({ ...p, emailDisplay: e.target.value }));
                        setIsSettingsDirty(true);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Office Address
                  </label>
                  <input
                    type="text"
                    value={draftSettings.addressDisplay}
                    onChange={(e) => {
                      setDraftSettings((p) => ({ ...p, addressDisplay: e.target.value }));
                      setIsSettingsDirty(true);
                    }}
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      LinkedIn URL
                    </label>
                    <input
                      type="url"
                      value={draftSettings.linkedinUrl}
                      onChange={(e) => {
                        setDraftSettings((p) => ({ ...p, linkedinUrl: e.target.value }));
                        setIsSettingsDirty(true);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      value={draftSettings.instagramUrl}
                      onChange={(e) => {
                        setDraftSettings((p) => ({ ...p, instagramUrl: e.target.value }));
                        setIsSettingsDirty(true);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Facebook URL
                    </label>
                    <input
                      type="url"
                      value={draftSettings.facebookUrl}
                      onChange={(e) => {
                        setDraftSettings((p) => ({ ...p, facebookUrl: e.target.value }));
                        setIsSettingsDirty(true);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSavingSettings}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1455D9] hover:bg-[#0A2055] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {isSavingSettings ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{isSavingSettings ? 'Saving Settings...' : 'Save & Publish Settings'}</span>
                </button>
              </div>
            </form>
          )}

          {/* ── VIEW C: ADMIN ACCESS MANAGEMENT ── */}
          {activeView.kind === 'admins' && isBootstrappedAdmin && (
            <div className="max-w-3xl space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <h2 className="text-base font-bold text-[#0A2055]">Grant Administrator Access</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Have a team member sign in at <code>/admin</code> once to copy their Firebase
                    UID, then add them below.
                  </p>
                </div>

                <form
                  onSubmit={handleAddAdminSubmit}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-5 space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Firebase User UID
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Paste Firebase UID"
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-5 space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="member@aasanbimaedu.com"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={isAddingAdmin}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0A2055] hover:bg-[#1455D9] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Add</span>
                    </button>
                  </div>
                </form>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2 className="text-base font-bold text-[#0A2055]">Authorized Administrators</h2>
                </div>
                <div className="divide-y divide-slate-100">
                  {/* Primary Owner */}
                  <div className="px-6 py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0A2055] truncate">
                        {BOOTSTRAPPED_ADMIN_EMAIL}
                      </p>
                      <p className="text-xs text-slate-500">Primary Owner (Always Authorized)</p>
                    </div>
                    <span className="text-xs font-semibold text-slate-500 shrink-0">Owner</span>
                  </div>

                  {/* Additional Admins */}
                  {admins.map((admin) => (
                    <div
                      key={admin.uid}
                      className="px-6 py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0A2055] truncate">
                          {admin.email}
                        </p>
                        <p className="text-xs font-mono text-slate-400 truncate">{admin.uid}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRevokeAdmin(admin.uid)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-semibold text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Revoke</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
