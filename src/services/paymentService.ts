import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { z } from 'zod';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  PAYMENT_CONSTRAINTS,
  type PaymentTransaction,
  type PaymentTransactionInput,
  type RazorpaySyncResponse,
} from '../types/payment';

export const recordPaymentSchema = z.object({
  razorpayPaymentId: z
    .string()
    .trim()
    .min(4, 'Enter the Razorpay Payment ID (e.g. pay_Q9x7K2mN8pL3vR).')
    .max(PAYMENT_CONSTRAINTS.fields.razorpayPaymentId, 'Payment ID is too long.')
    .regex(
      PAYMENT_CONSTRAINTS.idPattern,
      'Payment ID may contain only letters, numbers, underscores, and hyphens.'
    ),
  razorpayOrderId: z
    .string()
    .trim()
    .max(PAYMENT_CONSTRAINTS.fields.razorpayOrderId, 'Order ID is too long.')
    .optional()
    .default(''),
  studentName: z
    .string()
    .trim()
    .min(2, 'Enter the student full name.')
    .max(PAYMENT_CONSTRAINTS.fields.studentName, 'Student name is too long.'),
  studentEmail: z
    .string()
    .trim()
    .max(PAYMENT_CONSTRAINTS.fields.studentEmail, 'Email address is too long.')
    .refine(
      (val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      'Enter a valid student email address.'
    ),
  studentPhone: z
    .string()
    .trim()
    .max(PAYMENT_CONSTRAINTS.fields.studentPhone, 'Phone number is too long.')
    .refine(
      (val) => val === '' || /^[+\d\s()-]{7,25}$/.test(val),
      'Enter a valid phone number.'
    ),
  studentCollege: z
    .string()
    .trim()
    .max(PAYMENT_CONSTRAINTS.fields.studentCollege, 'College name is too long.')
    .optional()
    .default(''),
  graduationYear: z
    .string()
    .trim()
    .max(PAYMENT_CONSTRAINTS.fields.graduationYear, 'Graduation year is too long.')
    .refine(
      (val) => val === '' || /^\d{4}$/.test(val),
      'Enter a 4-digit graduation year (e.g. 2026).'
    )
    .optional()
    .default(''),
  programId: z
    .string()
    .trim()
    .min(1, 'Select a programme track.')
    .max(PAYMENT_CONSTRAINTS.fields.programId),
  programName: z
    .string()
    .trim()
    .min(1, 'Programme name is required.')
    .max(PAYMENT_CONSTRAINTS.fields.programName),
  programDuration: z
    .string()
    .trim()
    .max(PAYMENT_CONSTRAINTS.fields.programDuration)
    .optional()
    .default(''),
  amountInr: z
    .number({ message: 'Enter a valid positive amount in INR.' })
    .positive('Amount must be greater than ₹0.')
    .max(PAYMENT_CONSTRAINTS.maxAmountInr, 'Amount exceeds the maximum allowed limit.'),
  paymentMethod: z
    .string()
    .trim()
    .min(1, 'Select a payment method.')
    .max(PAYMENT_CONSTRAINTS.fields.paymentMethod),
  paidAt: z
    .string()
    .trim()
    .min(8, 'Enter the payment date.')
    .max(PAYMENT_CONSTRAINTS.fields.paidAt),
  notes: z
    .string()
    .trim()
    .max(PAYMENT_CONSTRAINTS.fields.notes, 'Notes must be 500 characters or fewer.')
    .optional()
    .default(''),
});

export type RecordPaymentFormValues = z.infer<typeof recordPaymentSchema>;

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function sanitizeSlug(value: string, maxLen: number): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLen);
  return cleaned || 'programme';
}

export function sanitizeTransactionId(razorpayPaymentId: string): string {
  const cleaned = razorpayPaymentId
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, PAYMENT_CONSTRAINTS.fields.transactionId);
  return cleaned || `pay_${Date.now().toString(36)}`;
}

export function parsePriceToNumber(priceStr?: string): number {
  if (!priceStr) return 0;
  const numeric = Number(priceStr.replace(/[^0-9.]/g, ''));
  return Number.isFinite(numeric) && numeric > 0 ? numeric : 0;
}

export function formatInr(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export function formatPaymentDate(iso: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatPaymentMethod(method: string): string {
  const normalized = (method || '').trim().toLowerCase();
  switch (normalized) {
    case 'upi':
      return 'UPI';
    case 'card':
      return 'Card';
    case 'netbanking':
      return 'NetBanking';
    case 'wallet':
      return 'Wallet';
    case 'emi':
      return 'EMI';
    case 'bank_transfer':
      return 'Bank Transfer';
    default:
      return normalized ? normalized.charAt(0).toUpperCase() + normalized.slice(1) : 'Razorpay';
  }
}

export function subscribeToSuccessfulPayments(
  options: { isBootstrappedAdmin: boolean; adminUid: string },
  onData: (transactions: PaymentTransaction[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const constraints = [where('status', '==', 'captured')];
  if (!options.isBootstrappedAdmin) {
    constraints.push(where('createdBy', '==', options.adminUid));
  }

  const q = query(collection(db, 'payment_transactions'), ...constraints);

  return onSnapshot(
    q,
    (snapshot) => {
      const rows: PaymentTransaction[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Partial<PaymentTransaction>;
        if (data && data.status === 'captured' && data.razorpayPaymentId) {
          rows.push({
            transactionId: data.transactionId || docSnap.id,
            razorpayPaymentId: data.razorpayPaymentId,
            razorpayOrderId: data.razorpayOrderId || '',
            status: 'captured',
            studentName: data.studentName || 'Student',
            studentEmail: data.studentEmail || '',
            studentPhone: data.studentPhone || '',
            studentCollege: data.studentCollege || '',
            graduationYear: data.graduationYear || '',
            programId: data.programId || 'programme',
            programName: data.programName || 'Internship Programme',
            programDuration: data.programDuration || '',
            amountInr: typeof data.amountInr === 'number' ? data.amountInr : 0,
            currency: data.currency || 'INR',
            paymentMethod: data.paymentMethod || 'other',
            paidAt: data.paidAt || '',
            source: data.source === 'razorpay_api' ? 'razorpay_api' : 'admin_recorded',
            notes: data.notes || '',
            createdAt: data.createdAt,
            createdBy: data.createdBy || '',
          });
        }
      });

      rows.sort((a, b) => {
        const timeA = Date.parse(a.paidAt || '') || 0;
        const timeB = Date.parse(b.paidAt || '') || 0;
        return timeB - timeA;
      });

      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'payment_transactions');
      } catch (wrapped) {
        if (onError) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    }
  );
}

export async function savePaymentTransaction(
  input: PaymentTransactionInput,
  adminUid: string
): Promise<PaymentTransaction> {
  if (!PAYMENT_CONSTRAINTS.idPattern.test(adminUid)) {
    throw new Error('Invalid administrator UID.');
  }

  const razorpayPaymentId = sanitizeTransactionId(input.razorpayPaymentId);
  if (razorpayPaymentId.length < 4) {
    throw new Error('Razorpay Payment ID must be at least 4 valid characters.');
  }

  const transactionId = razorpayPaymentId;
  const amountInr = Math.round(Number(input.amountInr) * 100) / 100;
  if (!Number.isFinite(amountInr) || amountInr <= 0 || amountInr > PAYMENT_CONSTRAINTS.maxAmountInr) {
    throw new Error('Payment amount must be a valid positive number in INR.');
  }

  const parsedPaidAt = input.paidAt ? new Date(input.paidAt) : new Date();
  const paidAtIso = Number.isNaN(parsedPaidAt.getTime())
    ? new Date().toISOString()
    : parsedPaidAt.toISOString();

  const cleanDoc: Omit<PaymentTransaction, 'createdAt'> & { createdAt: ReturnType<typeof serverTimestamp> } = {
    transactionId,
    razorpayPaymentId,
    razorpayOrderId: clampString(input.razorpayOrderId || '', PAYMENT_CONSTRAINTS.fields.razorpayOrderId),
    status: 'captured',
    studentName: clampString(input.studentName || 'Student', PAYMENT_CONSTRAINTS.fields.studentName) || 'Student',
    studentEmail: clampString(input.studentEmail || '', PAYMENT_CONSTRAINTS.fields.studentEmail),
    studentPhone: clampString(input.studentPhone || '', PAYMENT_CONSTRAINTS.fields.studentPhone),
    studentCollege: clampString(input.studentCollege || '', PAYMENT_CONSTRAINTS.fields.studentCollege),
    graduationYear: clampString(input.graduationYear || '', PAYMENT_CONSTRAINTS.fields.graduationYear),
    programId: sanitizeSlug(input.programId || input.programName || 'programme', PAYMENT_CONSTRAINTS.fields.programId),
    programName: clampString(input.programName || 'Internship Programme', PAYMENT_CONSTRAINTS.fields.programName) || 'Internship Programme',
    programDuration: clampString(input.programDuration || '', PAYMENT_CONSTRAINTS.fields.programDuration),
    amountInr,
    currency: clampString(input.currency || 'INR', PAYMENT_CONSTRAINTS.fields.currency).toUpperCase() || 'INR',
    paymentMethod: clampString(input.paymentMethod || 'other', PAYMENT_CONSTRAINTS.fields.paymentMethod).toLowerCase() || 'other',
    paidAt: paidAtIso.slice(0, PAYMENT_CONSTRAINTS.fields.paidAt),
    source: input.source === 'razorpay_api' ? 'razorpay_api' : 'admin_recorded',
    notes: clampString(input.notes || '', PAYMENT_CONSTRAINTS.fields.notes),
    createdAt: serverTimestamp(),
    createdBy: adminUid.slice(0, PAYMENT_CONSTRAINTS.fields.createdBy),
  };

  const path = `payment_transactions/${transactionId}`;
  try {
    await setDoc(doc(db, 'payment_transactions', transactionId), cleanDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    ...cleanDoc,
    createdAt: paidAtIso,
  };
}

export async function deletePaymentTransaction(transactionId: string): Promise<void> {
  if (!PAYMENT_CONSTRAINTS.idPattern.test(transactionId)) {
    throw new Error('Invalid transaction ID.');
  }
  const path = `payment_transactions/${transactionId}`;
  try {
    await deleteDoc(doc(db, 'payment_transactions', transactionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchLiveRazorpayTransactions(count = 50): Promise<RazorpaySyncResponse> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Administrator sign-in is required to fetch Razorpay transactions.');
  }

  const idToken = await currentUser.getIdToken();
  const safeCount = Math.min(Math.max(1, Math.floor(count)), 100);
  const response = await fetch(`/api/admin/razorpay/payments?count=${safeCount}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'X-Firebase-Auth': idToken,
    },
    cache: 'no-store',
  });

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const rawText = await response.text();

  if (!contentType.includes('application/json') || rawText.trim().startsWith('<')) {
    return {
      configured: false,
      transactions: [],
      message:
        'Live Razorpay API sync requires the Node server backend with RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET configured. Stored Firestore transactions remain available below.',
    };
  }

  let parsed: Partial<RazorpaySyncResponse>;
  try {
    parsed = JSON.parse(rawText) as Partial<RazorpaySyncResponse>;
  } catch {
    throw new Error('Received an invalid response while contacting the Razorpay sync endpoint.');
  }

  if (!response.ok) {
    throw new Error(parsed.error || `Razorpay sync failed (HTTP ${response.status}).`);
  }

  return {
    configured: Boolean(parsed.configured),
    transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
    fetchedCount: typeof parsed.fetchedCount === 'number' ? parsed.fetchedCount : 0,
    message: typeof parsed.message === 'string' ? parsed.message : undefined,
  };
}

export async function syncRazorpayTransactionsToFirestore(
  fetched: PaymentTransactionInput[],
  existingIds: Set<string>,
  adminUid: string
): Promise<{ importedCount: number; skippedCount: number }> {
  let importedCount = 0;
  let skippedCount = 0;

  for (const item of fetched) {
    const id = sanitizeTransactionId(item.razorpayPaymentId);
    if (existingIds.has(id)) {
      skippedCount += 1;
      continue;
    }
    await savePaymentTransaction({ ...item, source: 'razorpay_api' }, adminUid);
    existingIds.add(id);
    importedCount += 1;
  }

  return { importedCount, skippedCount };
}

function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  // Neutralize spreadsheet formula injection characters
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (str.includes(',') || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportPaymentsToCsv(transactions: PaymentTransaction[]): void {
  const headers = [
    'Payment Date',
    'Razorpay Payment ID',
    'Razorpay Order ID',
    'Status',
    'Student Name',
    'Student Email',
    'Student Phone',
    'College / Institution',
    'Graduation Year',
    'Chosen Program',
    'Duration',
    'Amount (INR)',
    'Method',
    'Source',
    'Notes',
  ];

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...transactions.map((tx) =>
      [
        formatPaymentDate(tx.paidAt),
        tx.razorpayPaymentId,
        tx.razorpayOrderId,
        tx.status,
        tx.studentName,
        tx.studentEmail,
        tx.studentPhone,
        tx.studentCollege,
        tx.graduationYear,
        tx.programName,
        tx.programDuration,
        tx.amountInr,
        formatPaymentMethod(tx.paymentMethod),
        tx.source === 'razorpay_api' ? 'Razorpay API' : 'Admin Verified',
        tx.notes,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `aasan-bima-payment-history-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
