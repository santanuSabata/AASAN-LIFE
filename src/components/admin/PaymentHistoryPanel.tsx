import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Info,
  Loader2,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { DEFAULT_PAYMENT_PLANS_DATA, type PaymentPlanItem } from '../PaymentPlansSection';
import {
  deletePaymentTransaction,
  exportPaymentsToCsv,
  fetchLiveRazorpayTransactions,
  formatInr,
  formatPaymentDate,
  formatPaymentMethod,
  parsePriceToNumber,
  recordPaymentSchema,
  sanitizeSlug,
  savePaymentTransaction,
  subscribeToSuccessfulPayments,
  syncRazorpayTransactionsToFirestore,
} from '../../services/paymentService';
import type { PaymentTransaction } from '../../types/payment';

interface PaymentHistoryPanelProps {
  adminUid: string;
  isBootstrappedAdmin: boolean;
  configuredPlans?: PaymentPlanItem[];
  onCountChange?: (count: number) => void;
  openRecordTrigger?: number;
  syncTrigger?: number;
}

const INPUT_CLASS =
  'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-[#0A2055] placeholder:text-slate-400 focus:outline-none focus:border-[#1455D9] focus:ring-2 focus:ring-[#1455D9]/15 transition-all';

function toLocalDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export const PaymentHistoryPanel: React.FC<PaymentHistoryPanelProps> = ({
  adminUid,
  isBootstrappedAdmin,
  configuredPlans,
  onCountChange,
  openRecordTrigger = 0,
  syncTrigger = 0,
}) => {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);

  // Razorpay API sync state
  const [isSyncing, setIsSyncing] = useState(false);
  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [programFilter, setProgramFilter] = useState<string>('all');

  // Row selection & copy feedback
  const [selectedTx, setSelectedTx] = useState<PaymentTransaction | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Record Verified Payment modal state
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const availablePlans = useMemo<PaymentPlanItem[]>(() => {
    if (Array.isArray(configuredPlans) && configuredPlans.length > 0) {
      return configuredPlans;
    }
    return DEFAULT_PAYMENT_PLANS_DATA.plans;
  }, [configuredPlans]);

  const initialPlan = availablePlans[0] ?? DEFAULT_PAYMENT_PLANS_DATA.plans[0];

  const [formState, setFormState] = useState({
    razorpayPaymentId: '',
    razorpayOrderId: '',
    studentName: '',
    studentEmail: '',
    studentPhone: '',
    studentCollege: '',
    graduationYear: '',
    programId: initialPlan?.id || 'foundation',
    programName: initialPlan?.name || 'FOUNDATION',
    programDuration: initialPlan?.duration || '2 MONTHS',
    amountInr: String(parsePriceToNumber(initialPlan?.price) || 14999),
    includeGst: false,
    paymentMethod: 'upi',
    paidAt: toLocalDateTimeInputValue(new Date()),
    notes: '',
  });

  const existingIdsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    existingIdsRef.current = new Set(transactions.map((t) => t.transactionId));
  }, [transactions]);

  // Realtime Firestore subscription to captured Razorpay transactions
  useEffect(() => {
    setLoading(true);
    setFirestoreError(null);
    const unsub = subscribeToSuccessfulPayments(
      { isBootstrappedAdmin, adminUid },
      (rows) => {
        setTransactions(rows);
        setLoading(false);
        onCountChange?.(rows.length);
      },
      (err) => {
        setLoading(false);
        setFirestoreError(err.message || 'Unable to load payment history from Firestore.');
      }
    );
    return () => unsub();
  }, [adminUid, isBootstrappedAdmin, onCountChange]);

  const handleSyncRazorpay = useCallback(
    async (silent = false) => {
      setIsSyncing(true);
      if (!silent) {
        setNoticeDismissed(false);
      }
      try {
        const result = await fetchLiveRazorpayTransactions(100);
        setRazorpayConfigured(result.configured);

        if (!result.configured) {
          setSyncNotice(
            result.message ||
              'Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings > Secrets to sync captured transactions directly from Razorpay.'
          );
          if (!silent) {
            toast('Razorpay server keys not configured yet — showing saved transactions.', {
              icon: 'ℹ️',
            });
          }
          return;
        }

        setSyncNotice(null);
        const existingSet = new Set(existingIdsRef.current);
        const { importedCount } = await syncRazorpayTransactionsToFirestore(
          result.transactions,
          existingSet,
          adminUid
        );
        setLastSyncedAt(new Date().toISOString());

        if (!silent) {
          if (importedCount > 0) {
            toast.success(
              `Synced ${importedCount} new successful Razorpay transaction${importedCount === 1 ? '' : 's'}.`
            );
          } else {
            toast.success(
              `Payment history is up to date (${result.transactions.length} captured on Razorpay).`
            );
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to sync from Razorpay.';
        setSyncNotice(msg);
        if (!silent) {
          toast.error(msg);
        }
      } finally {
        setIsSyncing(false);
      }
    },
    [adminUid]
  );

  // Silent initial sync check when Payment History mounts
  const hasAutoSyncedRef = useRef(false);
  useEffect(() => {
    if (hasAutoSyncedRef.current) return;
    hasAutoSyncedRef.current = true;
    void handleSyncRazorpay(true);
  }, [handleSyncRazorpay]);

  // Allow AdminPage top bar buttons to trigger modal or sync
  useEffect(() => {
    if (openRecordTrigger > 0) {
      setFormErrors({});
      setFormState((prev) => ({
        ...prev,
        razorpayPaymentId: '',
        razorpayOrderId: '',
        studentName: '',
        studentEmail: '',
        studentPhone: '',
        studentCollege: '',
        graduationYear: '',
        paidAt: toLocalDateTimeInputValue(new Date()),
        notes: '',
      }));
      setRecordModalOpen(true);
    }
  }, [openRecordTrigger]);

  useEffect(() => {
    if (syncTrigger > 0) {
      void handleSyncRazorpay(false);
    }
  }, [syncTrigger, handleSyncRazorpay]);

  const programFilterOptions = useMemo(() => {
    const base: Array<{ id: string; label: string }> = [
      { id: 'all', label: 'All Programs' },
      { id: 'foundation', label: 'Foundation' },
      { id: 'professional', label: 'Professional' },
      { id: 'advanced', label: 'Advanced' },
    ];
    const seen = new Set(base.map((o) => o.id));
    for (const tx of transactions) {
      const slug = sanitizeSlug(tx.programId || tx.programName, 64);
      if (!seen.has(slug)) {
        seen.add(slug);
        base.push({ id: slug, label: tx.programName });
      }
    }
    return base;
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (programFilter !== 'all') {
        const txProgramSlug = sanitizeSlug(tx.programId || tx.programName, 64);
        const matchesSlug =
          txProgramSlug === programFilter ||
          tx.programName.toLowerCase().includes(programFilter);
        if (!matchesSlug) return false;
      }

      if (!q) return true;
      return (
        tx.studentName.toLowerCase().includes(q) ||
        tx.studentEmail.toLowerCase().includes(q) ||
        tx.studentPhone.toLowerCase().includes(q) ||
        tx.studentCollege.toLowerCase().includes(q) ||
        tx.razorpayPaymentId.toLowerCase().includes(q) ||
        tx.razorpayOrderId.toLowerCase().includes(q) ||
        tx.programName.toLowerCase().includes(q)
      );
    });
  }, [transactions, searchQuery, programFilter]);

  const metrics = useMemo(() => {
    let totalInr = 0;
    let foundationCount = 0;
    let professionalCount = 0;
    let advancedCount = 0;

    for (const tx of transactions) {
      totalInr += Number.isFinite(tx.amountInr) ? tx.amountInr : 0;
      const lower = `${tx.programId} ${tx.programName}`.toLowerCase();
      if (lower.includes('foundation')) foundationCount += 1;
      else if (lower.includes('professional')) professionalCount += 1;
      else if (lower.includes('advanced')) advancedCount += 1;
    }

    return {
      totalInr,
      totalCount: transactions.length,
      foundationCount,
      professionalCount,
      advancedCount,
    };
  }, [transactions]);

  const handleCopyId = async (value: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(value);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedId((prev) => (prev === value ? null : prev)), 1800);
    } catch {
      toast.error('Could not copy value.');
    }
  };

  const handlePlanChange = (planId: string) => {
    const matched = availablePlans.find((p) => p.id === planId);
    if (!matched) {
      setFormState((prev) => ({ ...prev, programId: planId }));
      return;
    }
    const baseAmount = parsePriceToNumber(matched.price);
    const computedAmount = formState.includeGst
      ? Math.round(baseAmount * 1.18 * 100) / 100
      : baseAmount;

    setFormState((prev) => ({
      ...prev,
      programId: matched.id,
      programName: matched.name,
      programDuration: matched.duration,
      amountInr: computedAmount > 0 ? String(computedAmount) : prev.amountInr,
    }));
  };

  const handleToggleGst = (checked: boolean) => {
    const matched = availablePlans.find((p) => p.id === formState.programId);
    const baseAmount = matched ? parsePriceToNumber(matched.price) : 0;
    setFormState((prev) => ({
      ...prev,
      includeGst: checked,
      amountInr:
        baseAmount > 0
          ? String(checked ? Math.round(baseAmount * 1.18 * 100) / 100 : baseAmount)
          : prev.amountInr,
    }));
  };

  const handleRecordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const numericAmount = Number(formState.amountInr);
    const parsed = recordPaymentSchema.safeParse({
      razorpayPaymentId: formState.razorpayPaymentId,
      razorpayOrderId: formState.razorpayOrderId,
      studentName: formState.studentName,
      studentEmail: formState.studentEmail,
      studentPhone: formState.studentPhone,
      studentCollege: formState.studentCollege,
      graduationYear: formState.graduationYear,
      programId: sanitizeSlug(formState.programId || formState.programName, 64),
      programName: formState.programName,
      programDuration: formState.programDuration,
      amountInr: Number.isFinite(numericAmount) ? numericAmount : -1,
      paymentMethod: formState.paymentMethod,
      paidAt: formState.paidAt ? new Date(formState.paidAt).toISOString() : new Date().toISOString(),
      notes: formState.notes,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFormErrors(nextErrors);
      return;
    }

    setIsSavingRecord(true);
    try {
      await savePaymentTransaction(
        {
          razorpayPaymentId: parsed.data.razorpayPaymentId,
          razorpayOrderId: parsed.data.razorpayOrderId,
          studentName: parsed.data.studentName,
          studentEmail: parsed.data.studentEmail,
          studentPhone: parsed.data.studentPhone,
          studentCollege: parsed.data.studentCollege,
          graduationYear: parsed.data.graduationYear,
          programId: parsed.data.programId,
          programName: parsed.data.programName,
          programDuration: parsed.data.programDuration,
          amountInr: parsed.data.amountInr,
          currency: 'INR',
          paymentMethod: parsed.data.paymentMethod,
          paidAt: parsed.data.paidAt,
          source: 'admin_recorded',
          notes: parsed.data.notes,
        },
        adminUid
      );
      toast.success('Successful Razorpay transaction recorded');
      setRecordModalOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save payment transaction.';
      toast.error(msg);
    } finally {
      setIsSavingRecord(false);
    }
  };

  const handleDeleteTransaction = async (txId: string) => {
    setIsDeleting(true);
    try {
      await deletePaymentTransaction(txId);
      setConfirmDeleteId(null);
      if (selectedTx?.transactionId === txId) {
        setSelectedTx(null);
      }
      toast.success('Payment record deleted');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to delete payment record.';
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCsv = () => {
    if (filteredTransactions.length === 0) {
      toast.error('No transactions available to export.');
      return;
    }
    exportPaymentsToCsv(filteredTransactions);
    toast.success(
      `Exported ${filteredTransactions.length} transaction${filteredTransactions.length === 1 ? '' : 's'} to CSV`
    );
  };

  return (
    <div className="space-y-6">
      {/* Compact Metric Summary Strip (Single-Elevation Surface with Hairline Dividers) */}
      <section
        aria-label="Payment summary"
        className="bg-white rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Total Fee Collected</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0A2055] tabular-nums tracking-tight">
            {formatInr(metrics.totalInr)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Captured Razorpay settlements</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Successful Transactions</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0A2055] tabular-nums tracking-tight">
            {metrics.totalCount}
          </p>
          <p className="mt-1 text-xs text-emerald-700 font-medium">Status: Captured only</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Programme Distribution</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-[#0A2055] tabular-nums">
            <span>Foundation {metrics.foundationCount}</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>Professional {metrics.professionalCount}</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>Advanced {metrics.advancedCount}</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Enrolled internship tracks</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Razorpay Connection</p>
          <p className="mt-1.5 text-sm font-semibold text-[#0A2055]">
            {razorpayConfigured === true
              ? 'Live API Connected'
              : razorpayConfigured === false
                ? 'Manual & Firestore Ledger'
                : 'Checking connection...'}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {lastSyncedAt
              ? `Last synced ${formatPaymentDate(lastSyncedAt)}`
              : 'Synced with Firestore ledger'}
          </p>
        </div>
      </section>

      {/* Non-blocking Razorpay API Setup / Error Notice */}
      {syncNotice && !noticeDismissed && (
        <div className="bg-white rounded-xl border border-slate-200 px-4 py-3.5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Info className="w-4 h-4 text-[#1455D9] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="text-xs text-slate-700 leading-relaxed">
              <p className="font-semibold text-[#0A2055]">Razorpay Live Sync Notice</p>
              <p className="mt-0.5">{syncNotice}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setNoticeDismissed(true)}
            aria-label="Dismiss notice"
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Firestore Error Notice */}
      {firestoreError && (
        <div className="bg-red-50 rounded-xl border border-red-200 px-4 py-3.5 flex items-start gap-2.5 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Unable to load payment history</p>
            <p className="mt-0.5 break-all">{firestoreError}</p>
          </div>
        </div>
      )}

      {/* Main Transactions Ledger Card */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Filter & Action Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
            {/* Search Input */}
            <div className="relative flex-1 max-w-sm">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student, email, phone, or pay_..."
                aria-label="Search payment transactions"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-[#0A2055] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#1455D9] focus:ring-2 focus:ring-[#1455D9]/15 transition-all"
              />
            </div>

            {/* Segmented Program Filter */}
            <div
              role="group"
              aria-label="Filter transactions by programme"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full"
            >
              {programFilterOptions.map((opt) => {
                const active = programFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setProgramFilter(opt.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#0A2055] shadow-xs'
                        : 'text-slate-600 hover:text-[#0A2055]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary Toolbar Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredTransactions.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-[#0A2055] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSyncRazorpay(false)}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-xs font-semibold text-[#0A2055] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#1455D9] ${isSyncing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isSyncing ? 'Syncing...' : 'Sync Razorpay'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFormErrors({});
                setFormState((prev) => ({
                  ...prev,
                  razorpayPaymentId: '',
                  razorpayOrderId: '',
                  studentName: '',
                  studentEmail: '',
                  studentPhone: '',
                  studentCollege: '',
                  graduationYear: '',
                  paidAt: toLocalDateTimeInputValue(new Date()),
                  notes: '',
                }));
                setRecordModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1455D9] hover:bg-[#0A2055] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Record Payment</span>
            </button>
          </div>
        </div>

        {/* Loading Skeleton State */}
        {loading ? (
          <div className="divide-y divide-slate-100" aria-busy="true" aria-label="Loading payments">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={`tx-skeleton-${i}`}
                className="px-5 py-4 grid grid-cols-12 gap-4 items-center animate-pulse"
              >
                <div className="col-span-2 h-4 bg-slate-100 rounded" />
                <div className="col-span-4 space-y-1.5">
                  <div className="h-4 w-36 bg-slate-100 rounded" />
                  <div className="h-3 w-48 bg-slate-100 rounded" />
                </div>
                <div className="col-span-2 h-4 w-28 bg-slate-100 rounded" />
                <div className="col-span-2 h-4 w-32 bg-slate-100 rounded" />
                <div className="col-span-2 h-4 w-20 bg-slate-100 rounded ml-auto" />
              </div>
            ))}
          </div>
        ) : filteredTransactions.length === 0 ? (
          /* Empty State */
          <div className="px-6 py-14 text-center max-w-lg mx-auto">
            <div className="w-11 h-11 rounded-xl bg-slate-100 text-[#0A2055] flex items-center justify-center mx-auto mb-4">
              <ReceiptText className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#0A2055]">
              {transactions.length === 0
                ? 'No successful Razorpay transactions yet'
                : 'No transactions match your current filter'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {transactions.length === 0
                ? 'Sync captured transactions directly from your Razorpay account using RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET, or record a verified Razorpay payment receipt below.'
                : 'Try clearing your search term or switching back to All Programs.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {transactions.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setProgramFilter('all');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A2055] cursor-pointer"
                >
                  Clear Filters
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void handleSyncRazorpay(false)}
                    disabled={isSyncing}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A2055] cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 text-[#1455D9] ${isSyncing ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>Sync from Razorpay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecordModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1455D9] hover:bg-[#0A2055] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Record Verified Payment</span>
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          /* High-Density Transactions Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-5 pr-3 whitespace-nowrap">Paid On</th>
                  <th className="py-3 px-3 whitespace-nowrap">Student Details</th>
                  <th className="py-3 px-3 whitespace-nowrap">Chosen Program</th>
                  <th className="py-3 px-3 whitespace-nowrap">Razorpay Payment ID</th>
                  <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredTransactions.map((tx) => {
                  const isSelected = selectedTx?.transactionId === tx.transactionId;
                  return (
                    <tr
                      key={tx.transactionId}
                      onClick={() => {
                        setSelectedTx(tx);
                        setConfirmDeleteId(null);
                      }}
                      className={`transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#F0F5FF]' : 'hover:bg-slate-50/90'
                      }`}
                    >
                      {/* Paid On */}
                      <td className="py-3.5 pl-5 pr-3 align-top whitespace-nowrap">
                        <p className="text-xs font-semibold text-[#0A2055] tabular-nums">
                          {formatPaymentDate(tx.paidAt)}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {tx.source === 'razorpay_api' ? 'Razorpay API' : 'Admin Verified'}
                        </p>
                      </td>

                      {/* Student Details */}
                      <td className="py-3.5 px-3 align-top min-w-[220px]">
                        <p className="font-semibold text-[#0A2055] leading-snug">
                          {tx.studentName}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-600">
                          {tx.studentEmail && <span>{tx.studentEmail}</span>}
                          {tx.studentEmail && tx.studentPhone && (
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                          )}
                          {tx.studentPhone && (
                            <span className="tabular-nums">{tx.studentPhone}</span>
                          )}
                        </div>
                        {(tx.studentCollege || tx.graduationYear) && (
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {[tx.studentCollege, tx.graduationYear ? `Class of ${tx.graduationYear}` : '']
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                      </td>

                      {/* Chosen Program */}
                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <p className="font-semibold text-[#0A2055]">{tx.programName}</p>
                        {tx.programDuration && (
                          <p className="text-xs text-slate-500 mt-0.5">{tx.programDuration}</p>
                        )}
                      </td>

                      {/* Razorpay ID & Method */}
                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <code className="text-xs font-mono text-[#0A2055] tabular-nums">
                            {tx.razorpayPaymentId}
                          </code>
                          <button
                            type="button"
                            onClick={(e) => void handleCopyId(tx.razorpayPaymentId, e)}
                            title="Copy Razorpay Payment ID"
                            aria-label={`Copy payment ID ${tx.razorpayPaymentId}`}
                            className="p-1 rounded text-slate-400 hover:text-[#1455D9] hover:bg-slate-100 cursor-pointer"
                          >
                            {copiedId === tx.razorpayPaymentId ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatPaymentMethod(tx.paymentMethod)}
                        </p>
                      </td>

                      {/* Amount & Captured Status */}
                      <td className="py-3.5 pl-3 pr-5 align-top text-right whitespace-nowrap">
                        <p className="font-bold text-[#0A2055] tabular-nums">
                          {formatInr(tx.amountInr)}
                        </p>
                        <p className="mt-0.5 inline-flex items-center justify-end gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Captured</span>
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Quiet Table Footer */}
            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/40 flex items-center justify-between text-xs text-slate-500 tabular-nums">
              <span>
                Showing {filteredTransactions.length} of {transactions.length} successful
                transaction{transactions.length === 1 ? '' : 's'}
              </span>
              <span>Click any row to inspect full receipt details</span>
            </div>
          </div>
        )}
      </section>

      {/* Slide-Over Transaction Details Drawer */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Transaction details"
        >
          <div
            className="fixed inset-0 bg-[#0A2055]/30"
            onClick={() => {
              setSelectedTx(null);
              setConfirmDeleteId(null);
            }}
          />
          <div className="relative z-10 w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Successful Razorpay Payment</span>
                </p>
                <h3 className="text-base font-bold text-[#0A2055] truncate mt-0.5">
                  {selectedTx.studentName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedTx(null);
                  setConfirmDeleteId(null);
                }}
                aria-label="Close transaction details"
                className="p-1.5 rounded-lg text-slate-500 hover:text-[#0A2055] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Amount Lockup */}
              <div className="pb-5 border-b border-slate-200 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">Captured Amount</p>
                  <p className="mt-1 text-3xl font-extrabold text-[#0A2055] tabular-nums tracking-tight">
                    {formatInr(selectedTx.amountInr)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-[#0A2055]">{selectedTx.programName}</p>
                  {selectedTx.programDuration && (
                    <p className="text-xs text-slate-500 mt-0.5">{selectedTx.programDuration}</p>
                  )}
                </div>
              </div>

              {/* Student Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Student Details
                </h4>
                <dl className="grid grid-cols-1 gap-2.5 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Full Name</dt>
                    <dd className="font-semibold text-[#0A2055] text-right">
                      {selectedTx.studentName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Email</dt>
                    <dd className="font-medium text-[#0A2055] text-right break-all">
                      {selectedTx.studentEmail || '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="font-medium text-[#0A2055] text-right tabular-nums">
                      {selectedTx.studentPhone || '—'}
                    </dd>
                  </div>
                  {selectedTx.studentCollege && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">College / Institution</dt>
                      <dd className="font-medium text-[#0A2055] text-right">
                        {selectedTx.studentCollege}
                      </dd>
                    </div>
                  )}
                  {selectedTx.graduationYear && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500">Graduation Year</dt>
                      <dd className="font-medium text-[#0A2055] text-right tabular-nums">
                        {selectedTx.graduationYear}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Razorpay Reference Details */}
              <div className="pt-5 border-t border-slate-200 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Razorpay Transaction Reference
                </h4>
                <dl className="grid grid-cols-1 gap-2.5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Payment ID</dt>
                    <dd className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#0A2055]">
                      <span>{selectedTx.razorpayPaymentId}</span>
                      <button
                        type="button"
                        onClick={() => void handleCopyId(selectedTx.razorpayPaymentId)}
                        className="p-1 rounded text-slate-400 hover:text-[#1455D9] cursor-pointer"
                        aria-label="Copy Payment ID"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </dd>
                  </div>
                  {selectedTx.razorpayOrderId && (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-slate-500">Order ID</dt>
                      <dd className="font-mono text-xs text-[#0A2055]">
                        {selectedTx.razorpayOrderId}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Payment Method</dt>
                    <dd className="font-medium text-[#0A2055]">
                      {formatPaymentMethod(selectedTx.paymentMethod)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Captured At</dt>
                    <dd className="font-medium text-[#0A2055] tabular-nums text-right">
                      {formatPaymentDate(selectedTx.paidAt)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Record Source</dt>
                    <dd className="font-medium text-[#0A2055]">
                      {selectedTx.source === 'razorpay_api' ? 'Razorpay Live API' : 'Admin Verified'}
                    </dd>
                  </div>
                </dl>
              </div>

              {selectedTx.notes && (
                <div className="pt-5 border-t border-slate-200 space-y-1.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Notes
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {selectedTx.notes}
                  </p>
                </div>
              )}
            </div>

            {/* Drawer Footer with Inline Delete Confirmation */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70">
              {confirmDeleteId === selectedTx.transactionId ? (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-red-700">Delete this payment record?</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => void handleDeleteTransaction(selectedTx.transactionId)}
                      className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-700 disabled:opacity-60 text-xs font-semibold text-white cursor-pointer"
                    >
                      {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedTx.transactionId)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete Record</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTx(null)}
                    className="px-4 py-2 rounded-lg bg-[#0A2055] hover:bg-[#1455D9] text-white text-xs font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Record Verified Razorpay Payment Modal */}
      {recordModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Record verified Razorpay payment"
        >
          <div
            className="fixed inset-0 bg-[#0A2055]/40"
            onClick={() => !isSavingRecord && setRecordModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <div>
                <h3 className="text-base font-bold text-[#0A2055]">
                  Record Verified Razorpay Transaction
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Log a confirmed Razorpay payment receipt with student details and chosen programme.
                </p>
              </div>
              <button
                type="button"
                disabled={isSavingRecord}
                onClick={() => setRecordModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-500 hover:text-[#0A2055] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleRecordSubmit}
              className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
            >
              {/* Razorpay Identifiers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Razorpay Payment ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="pay_Q9x7K2mN8pL3vR"
                    value={formState.razorpayPaymentId}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, razorpayPaymentId: e.target.value }))
                    }
                    className={`${INPUT_CLASS} font-mono`}
                  />
                  {formErrors.razorpayPaymentId && (
                    <p className="text-xs text-red-600">{formErrors.razorpayPaymentId}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Razorpay Order ID (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="order_Q9x7..."
                    value={formState.razorpayOrderId}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, razorpayOrderId: e.target.value }))
                    }
                    className={`${INPUT_CLASS} font-mono`}
                  />
                </div>
              </div>

              {/* Student Details */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Student Details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Student Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ananya Sharma"
                      value={formState.studentName}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, studentName: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    />
                    {formErrors.studentName && (
                      <p className="text-xs text-red-600">{formErrors.studentName}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="student@example.com"
                      value={formState.studentEmail}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, studentEmail: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    />
                    {formErrors.studentEmail && (
                      <p className="text-xs text-red-600">{formErrors.studentEmail}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formState.studentPhone}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, studentPhone: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    />
                    {formErrors.studentPhone && (
                      <p className="text-xs text-red-600">{formErrors.studentPhone}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2 space-y-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        College (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="Institution name"
                        value={formState.studentCollege}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, studentCollege: e.target.value }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700">Grad Year</label>
                      <input
                        type="text"
                        placeholder="2026"
                        value={formState.graduationYear}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, graduationYear: e.target.value }))
                        }
                        className={`${INPUT_CLASS} tabular-nums`}
                      />
                      {formErrors.graduationYear && (
                        <p className="text-xs text-red-600">{formErrors.graduationYear}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Programme & Payment Details */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Chosen Programme &amp; Settlement
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Chosen Programme Track <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formState.programId}
                      onChange={(e) => handlePlanChange(e.target.value)}
                      className={INPUT_CLASS}
                    >
                      {availablePlans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                          {plan.name} — {plan.duration} ({plan.price} {plan.taxLabel})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-700">
                        Amount Paid (INR) <span className="text-red-500">*</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formState.includeGst}
                          onChange={(e) => handleToggleGst(e.target.checked)}
                          className="rounded border-slate-300 text-[#1455D9] focus:ring-[#1455D9]"
                        />
                        <span>Include 18% GST</span>
                      </label>
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      value={formState.amountInr}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, amountInr: e.target.value }))
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                    {formErrors.amountInr && (
                      <p className="text-xs text-red-600">{formErrors.amountInr}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Payment Method
                    </label>
                    <select
                      value={formState.paymentMethod}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, paymentMethod: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="upi">UPI</option>
                      <option value="card">Credit / Debit Card</option>
                      <option value="netbanking">NetBanking</option>
                      <option value="wallet">Wallet</option>
                      <option value="emi">EMI</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Payment Date &amp; Time <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={formState.paidAt}
                      onChange={(e) => setFormState((p) => ({ ...p, paidAt: e.target.value }))}
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Receipt Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Batch month, invoice reference, or Razorpay link details"
                    value={formState.notes}
                    onChange={(e) => setFormState((p) => ({ ...p, notes: e.target.value }))}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isSavingRecord}
                  onClick={() => setRecordModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingRecord}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1455D9] hover:bg-[#0A2055] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  {isSavingRecord ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Save Captured Payment</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
