export type PaymentTransactionStatus = 'captured';

export type PaymentTransactionSource = 'razorpay_api' | 'admin_recorded';

export interface PaymentTransaction {
  transactionId: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  status: PaymentTransactionStatus;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  studentCollege: string;
  graduationYear: string;
  programId: string;
  programName: string;
  programDuration: string;
  amountInr: number;
  currency: string;
  paymentMethod: string;
  paidAt: string;
  source: PaymentTransactionSource;
  notes: string;
  createdAt?: unknown;
  createdBy: string;
}

export interface PaymentTransactionInput {
  razorpayPaymentId: string;
  razorpayOrderId?: string;
  studentName: string;
  studentEmail?: string;
  studentPhone?: string;
  studentCollege?: string;
  graduationYear?: string;
  programId: string;
  programName: string;
  programDuration?: string;
  amountInr: number;
  currency?: string;
  paymentMethod?: string;
  paidAt?: string;
  source: PaymentTransactionSource;
  notes?: string;
}

export interface RazorpaySyncResponse {
  configured: boolean;
  transactions: PaymentTransactionInput[];
  fetchedCount?: number;
  message?: string;
  error?: string;
}

export const PAYMENT_CONSTRAINTS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  slugPattern: /^[a-z0-9-]+$/,
  maxAmountInr: 10_000_000,
  fields: {
    transactionId: 64,
    razorpayPaymentId: 64,
    razorpayOrderId: 64,
    studentName: 120,
    studentEmail: 200,
    studentPhone: 30,
    studentCollege: 160,
    graduationYear: 16,
    programId: 64,
    programName: 120,
    programDuration: 40,
    currency: 8,
    paymentMethod: 40,
    paidAt: 40,
    notes: 500,
    createdBy: 128,
  },
} as const;
