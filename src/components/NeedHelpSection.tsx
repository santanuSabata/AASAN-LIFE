import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Loader2,
  MessageCircle,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCms } from '../context/CmsContext';
import {
  submitEnquiry,
  type CurrentStatus,
  type PreferredContactMethod,
} from '../services/enquiryService';
import needHelpPortraitImg from '../assets/images/need_help_student_portrait_1795687058432.jpg';
import { isSafeMediaUrl } from '../services/uploadService';

interface CountryOption {
  code: string;
  dial: string;
  label: string;
}

const COUNTRY_OPTIONS: CountryOption[] = [
  { code: 'IN', dial: '+91', label: 'India (+91)' },
  { code: 'AE', dial: '+971', label: 'UAE (+971)' },
  { code: 'UK', dial: '+44', label: 'United Kingdom (+44)' },
  { code: 'US', dial: '+1', label: 'United States (+1)' },
  { code: 'SG', dial: '+65', label: 'Singapore (+65)' },
];

export interface NeedHelpSectionData {
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  defaultCountryCode?: string;
  step1Label?: string;
  step2Label?: string;
  step3Label?: string;
  mobilePlaceholder?: string;
  namePlaceholder?: string;
  otpPlaceholder?: string;
  getOtpLabel?: string;
  step1ButtonLabel?: string;
  step2Heading?: string;
  step3Heading?: string;
  finalButtonLabel?: string;
  successTitle?: string;
  successMessage?: string;
  preferenceOptions?: string[];
  callbackSlots?: string[];
  backgroundOptions?: string[];
}

interface NeedHelpSectionProps {
  data?: NeedHelpSectionData;
}

const DEFAULT_PREFERENCES = [
  'Online Paid Internship Programme',
  'Corporate & Commercial Insurance',
  'Life, Health & General Insurance',
  'Claims & Risk Operations',
  '1-on-1 Career Counselling',
];

const DEFAULT_SLOTS = [
  'Morning (10 AM – 1 PM)',
  'Afternoon (1 PM – 5 PM)',
  'Evening (5 PM – 8 PM)',
];

const DEFAULT_BACKGROUNDS = [
  'College Student',
  'Fresh Graduate',
  'Working Professional (Non-Insurance)',
  'BFSI / Insurance Professional',
];

function mapBackgroundToStatus(bg: string): CurrentStatus {
  const lower = bg.toLowerCase();
  if (lower.includes('student')) return 'Student';
  if (lower.includes('graduate')) return 'Graduate';
  if (lower.includes('working') || lower.includes('professional')) return 'Working Professional';
  return 'Other';
}

export const NeedHelpSection: React.FC<NeedHelpSectionProps> = ({ data }) => {
  const { settings } = useCms();

  const title = data?.title || 'Need Help?';
  const subtitle = data?.subtitle || "Connect with us & know what's best for you.";
  const portraitSrc = isSafeMediaUrl(data?.imageUrl)
    ? data!.imageUrl!.trim()
    : needHelpPortraitImg;
  const step1Label = data?.step1Label || 'Details';
  const step2Label = data?.step2Label || 'Preferences';
  const step3Label = data?.step3Label || 'About You';
  const mobilePlaceholder = data?.mobilePlaceholder || 'Enter your mobile number';
  const namePlaceholder = data?.namePlaceholder || 'Name *';
  const otpPlaceholder = data?.otpPlaceholder || 'OTP';
  const getOtpLabel = data?.getOtpLabel || 'GET OTP';
  const step1ButtonLabel = data?.step1ButtonLabel || 'Submit';
  const step2Heading = data?.step2Heading || 'Choose your learning & callback preferences';
  const step3Heading = data?.step3Heading || 'Tell us a little about your background';
  const finalButtonLabel = data?.finalButtonLabel || 'Submit Request';
  const successTitle = data?.successTitle || 'We have received your request!';
  const successMessage =
    data?.successMessage ||
    'Our counsellor will reach out during your preferred slot to guide you on the right programme.';

  const preferenceOptions =
    Array.isArray(data?.preferenceOptions) && data.preferenceOptions.length > 0
      ? data.preferenceOptions
      : DEFAULT_PREFERENCES;

  const callbackSlots =
    Array.isArray(data?.callbackSlots) && data.callbackSlots.length > 0
      ? data.callbackSlots
      : DEFAULT_SLOTS;

  const backgroundOptions =
    Array.isArray(data?.backgroundOptions) && data.backgroundOptions.length > 0
      ? data.backgroundOptions
      : DEFAULT_BACKGROUNDS;

  const initialCountry =
    COUNTRY_OPTIONS.find((c) => c.code === data?.defaultCountryCode) || COUNTRY_OPTIONS[0];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [country, setCountry] = useState<CountryOption>(initialCountry);
  const [countryMenuOpen, setCountryMenuOpen] = useState(false);

  // Step 1: Details
  const [mobile, setMobile] = useState('');
  const [fullName, setFullName] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpCooldown, setOtpCooldown] = useState(0);

  // Step 2: Preferences
  const [selectedPreference, setSelectedPreference] = useState<string>(preferenceOptions[0] ?? '');
  const [contactMode, setContactMode] = useState<PreferredContactMethod>('Call');
  const [selectedSlot, setSelectedSlot] = useState<string>(callbackSlots[0] ?? '');

  // Step 3: About You
  const [selectedBackground, setSelectedBackground] = useState<string>(
    backgroundOptions[0] ?? ''
  );
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');

  // Status
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [portraitSrc]);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setOtpCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpCooldown]);

  const cleanedDigits = mobile.replace(/\D/g, '');
  const isMobileValid =
    country.code === 'IN' ? cleanedDigits.length === 10 : cleanedDigits.length >= 7;

  const handleRequestOtp = () => {
    setErrorMsg(null);
    if (!isMobileValid) {
      setErrorMsg(
        country.code === 'IN'
          ? 'Please enter a valid 10-digit mobile number before requesting OTP.'
          : 'Please enter a valid mobile number before requesting OTP.'
      );
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpCooldown(30);
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isMobileValid) {
      setErrorMsg(
        country.code === 'IN'
          ? 'Please enter a valid 10-digit mobile number.'
          : 'Please enter a valid mobile number.'
      );
      return;
    }
    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!generatedOtp) {
      setErrorMsg(`Please click "${getOtpLabel}" to generate your verification code.`);
      return;
    }
    if (otpInput.trim() !== generatedOtp) {
      setErrorMsg('The OTP entered does not match. Please check the verification code shown above.');
      return;
    }

    if (!preferenceOptions.includes(selectedPreference)) {
      setSelectedPreference(preferenceOptions[0] ?? '');
    }
    if (!callbackSlots.includes(selectedSlot)) {
      setSelectedSlot(callbackSlots[0] ?? '');
    }

    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!backgroundOptions.includes(selectedBackground)) {
      setSelectedBackground(backgroundOptions[0] ?? '');
    }
    setStep(3);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      await submitEnquiry({
        fullName: fullName.trim(),
        mobileNumber: `${country.dial} ${cleanedDigits}`,
        email: email.trim() || 'Not provided',
        qualification: `${selectedPreference} | Slot: ${selectedSlot}${note.trim() ? ` | Note: ${note.trim()}` : ''}`,
        currentStatus: mapBackgroundToStatus(selectedBackground),
        city: city.trim() || 'Not provided',
        preferredContact: contactMode,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit your request right now.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setMobile('');
    setFullName('');
    setOtpInput('');
    setGeneratedOtp(null);
    setOtpCooldown(0);
    setCity('');
    setEmail('');
    setNote('');
    setErrorMsg(null);
    setSubmitted(false);
  };

  const whatsappDigits = (settings.whatsappDigits || '').replace(/\D/g, '');
  const whatsappConnectUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        `Hello ${settings.companyName || 'AASAN BIMA EDUCATION'} Team,\nI just submitted a Need Help request.\nName: ${fullName.trim()}\nMobile: ${country.dial} ${cleanedDigits}\nInterest: ${selectedPreference}\nPreferred Slot: ${selectedSlot}\nBackground: ${selectedBackground}`
      )}`
    : null;

  const steps: Array<{ num: 1 | 2 | 3; label: string }> = [
    { num: 1, label: step1Label },
    { num: 2, label: step2Label },
    { num: 3, label: step3Label },
  ];

  const isStep1Ready =
    isMobileValid && fullName.trim().length >= 2 && Boolean(generatedOtp) && otpInput.trim().length >= 4;

  return (
    <section
      id="need-help"
      aria-labelledby="need-help-heading"
      className="relative overflow-hidden bg-gradient-to-br from-[#FDE2DE] via-[#FEE8E5] to-[#FFF1EF] border-y border-[#E57054]/15"
    >
      {/* Subtle concentric ring motif top-left matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full border-[14px] border-[#F8CEC7]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full border-[10px] border-[#F8CEC7]/30"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-0 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Heading + Subtitle + Thoughtful Portrait */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div className="max-w-xs sm:max-w-sm">
              <h2
                id="need-help-heading"
                className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-[#2A2D34] tracking-tight leading-tight text-balance"
              >
                {title}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#4A4E57] leading-relaxed">
                {subtitle}
              </p>
            </div>

            {/* Bottom-Left Expressive Portrait + Floating Question Mark */}
            <div className="relative mt-8 lg:mt-6 flex items-end justify-center lg:justify-start">
              {/* Floating stylized coral/gold Question Mark SVG */}
              <div
                aria-hidden="true"
                className="absolute top-2 right-[18%] sm:right-[24%] lg:right-[16%] z-20 select-none"
              >
                <svg
                  width="54"
                  height="68"
                  viewBox="0 0 54 68"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="drop-shadow-[0_6px_12px_rgba(229,112,84,0.2)]"
                >
                  <path
                    d="M14 21C14 13.8 19.6 8.5 27.2 8.5C34.5 8.5 40 13.4 40 20.1C40 25.4 36.7 28.8 32.3 31.6C29 33.7 27.6 35.6 27.6 39.2V41.5"
                    stroke="#C5623E"
                    strokeWidth="7.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M14 21C14 13.8 19.6 8.5 27.2 8.5C34.5 8.5 40 13.4 40 20.1C40 25.4 36.7 28.8 32.3 31.6C29 33.7 27.6 35.6 27.6 39.2V41.5"
                    stroke="#F4C77B"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <circle cx="27.6" cy="54.5" r="4.5" fill="#F4C77B" stroke="#C5623E" strokeWidth="2.4" />
                </svg>
              </div>

              {!imageError ? (
                <div className="relative w-full max-w-[340px] sm:max-w-[370px] aspect-square overflow-hidden rounded-t-3xl lg:rounded-3xl">
                  <img
                    src={portraitSrc}
                    alt="Learner looking for career and course guidance"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover object-top"
                  />
                  {/* Soft edge fade so portrait blends smoothly into blush section background */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 shadow-[inset_0_0_28px_18px_#FDE4E0]"
                  />
                </div>
              ) : (
                <div className="w-full max-w-[320px] aspect-[4/3] rounded-2xl bg-[#FCD6CF]/60 border border-[#E57054]/20 flex flex-col items-center justify-center p-6 text-center">
                  <HelpCircle className="w-10 h-10 text-[#E57054] mb-2" aria-hidden="true" />
                  <p className="text-sm font-bold text-[#2A2D34]">{title}</p>
                  <p className="text-xs text-[#4A4E57] mt-1">{subtitle}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: 3-Step Indicator + White Elevated Card */}
          <div className="lg:col-span-7 flex flex-col justify-center pb-12 lg:pb-4">
            {/* 3-Step Horizontal Stepper */}
            <nav
              aria-label="Help request steps"
              className="flex items-center justify-between gap-2 sm:gap-4 mb-6 sm:mb-7 px-1"
            >
              {steps.map((item, idx) => {
                const isActive = !submitted && step === item.num;
                const isCompleted = submitted || step > item.num;
                const canJumpBack = !submitted && step > item.num;

                return (
                  <React.Fragment key={item.num}>
                    <button
                      type="button"
                      disabled={!canJumpBack}
                      onClick={() => {
                        if (canJumpBack) {
                          setErrorMsg(null);
                          setStep(item.num);
                        }
                      }}
                      className={`inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 transition-opacity ${
                        canJumpBack ? 'cursor-pointer hover:opacity-85' : 'cursor-default'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full inline-flex items-center justify-center text-xs font-bold tabular-nums transition-colors ${
                          isActive || isCompleted
                            ? 'bg-[#E57054] text-white shadow-[0_3px_10px_rgba(229,112,84,0.3)]'
                            : 'bg-[#B4BEC8] text-white'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          item.num
                        )}
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-semibold transition-colors ${
                          isActive
                            ? 'text-[#E57054]'
                            : isCompleted
                              ? 'text-[#2A2D34]'
                              : 'text-[#8C96A2]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>

                    {idx < steps.length - 1 && (
                      <div
                        aria-hidden="true"
                        className={`flex-1 h-px transition-colors ${
                          submitted || step > item.num ? 'bg-[#E57054]/55' : 'bg-[#D6C5C2]'
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </nav>

            {/* White Elevated Card */}
            <div className="bg-white rounded-xl shadow-[0_14px_40px_rgba(166,76,62,0.08)] px-6 py-8 sm:px-11 sm:py-10">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="text-center py-4 space-y-5"
                  >
                    <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-7 h-7 text-emerald-600" aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5 max-w-md mx-auto">
                      <h3 className="text-xl font-bold text-[#2A2D34]">{successTitle}</h3>
                      <p className="text-sm text-[#5A6270] leading-relaxed">{successMessage}</p>
                    </div>

                    <div className="bg-[#FFF7F5] border border-[#E57054]/20 rounded-xl p-4 text-left text-xs sm:text-sm text-[#3F444E] space-y-1.5 max-w-md mx-auto">
                      <p>
                        <span className="font-semibold text-[#2A2D34]">Name:</span> {fullName}
                      </p>
                      <p>
                        <span className="font-semibold text-[#2A2D34]">Mobile:</span> {country.dial}{' '}
                        {cleanedDigits}
                      </p>
                      <p>
                        <span className="font-semibold text-[#2A2D34]">Track:</span>{' '}
                        {selectedPreference}
                      </p>
                      <p>
                        <span className="font-semibold text-[#2A2D34]">Preferred Callback:</span>{' '}
                        {contactMode} · {selectedSlot}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      {whatsappConnectUrl && (
                        <a
                          href={whatsappConnectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E57054] hover:bg-[#D15A3E] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
                          <span>Connect on WhatsApp</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-[#2A2D34] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        <span>Submit Another</span>
                      </button>
                    </div>
                  </motion.div>
                ) : step === 1 ? (
                  <motion.form
                    key="step-1"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    onSubmit={handleStep1Submit}
                    noValidate
                    className="space-y-7"
                  >
                    {/* Row 1: Country Code + Mobile Number + GET OTP */}
                    <div className="relative flex items-center gap-2.5 pb-2.5 border-b border-slate-300 focus-within:border-[#E57054] transition-colors">
                      <div className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => setCountryMenuOpen((prev) => !prev)}
                          aria-haspopup="listbox"
                          aria-expanded={countryMenuOpen}
                          className="inline-flex items-center gap-1 text-sm sm:text-base font-semibold text-[#1E232B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E57054] rounded"
                        >
                          <span className="font-bold tracking-wide">{country.code}</span>
                          <ChevronDown className="w-3.5 h-3.5 text-[#2A2D34]" aria-hidden="true" />
                          <span className="ml-0.5 font-medium text-[#2A2D34] tabular-nums">
                            {country.dial}
                          </span>
                        </button>

                        {countryMenuOpen && (
                          <div
                            role="listbox"
                            className="absolute left-0 top-full mt-2 w-48 bg-white rounded-lg border border-slate-200 shadow-lg py-1 z-30"
                          >
                            {COUNTRY_OPTIONS.map((opt) => (
                              <button
                                key={opt.code}
                                type="button"
                                role="option"
                                aria-selected={opt.code === country.code}
                                onClick={() => {
                                  setCountry(opt);
                                  setCountryMenuOpen(false);
                                }}
                                className={`w-full px-3 py-2 text-left text-xs font-medium flex items-center justify-between hover:bg-[#FFF4F2] cursor-pointer ${
                                  opt.code === country.code
                                    ? 'text-[#E57054] font-semibold bg-[#FFF7F5]'
                                    : 'text-slate-700'
                                }`}
                              >
                                <span>{opt.label}</span>
                                <span className="tabular-nums text-slate-400">{opt.code}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <span aria-hidden="true" className="text-slate-400 select-none">
                        |
                      </span>

                      <input
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        value={mobile}
                        onChange={(e) => {
                          setMobile(e.target.value.replace(/[^\d\s-]/g, '').slice(0, 15));
                          if (errorMsg) setErrorMsg(null);
                        }}
                        placeholder={mobilePlaceholder}
                        aria-label="Mobile number"
                        className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-[#1E232B] placeholder:text-[#7A8491] focus:outline-none tabular-nums"
                      />

                      <button
                        type="button"
                        onClick={handleRequestOtp}
                        disabled={otpCooldown > 0}
                        className={`text-xs sm:text-sm font-bold tracking-wide uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                          otpCooldown > 0
                            ? 'text-[#D8A59C]'
                            : isMobileValid
                              ? 'text-[#E57054] hover:text-[#C55034]'
                              : 'text-[#F0BEB4] hover:text-[#E57054]'
                        }`}
                      >
                        {otpCooldown > 0 ? `RESEND (${otpCooldown}s)` : getOtpLabel}
                      </button>
                    </div>

                    {generatedOtp && (
                      <div
                        role="status"
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#FFF6F4] border border-[#E57054]/25 text-xs text-[#4A4E57]"
                      >
                        <span>
                          Verification code sent to{' '}
                          <strong className="text-[#2A2D34] tabular-nums">
                            {country.dial} {cleanedDigits}
                          </strong>
                          . Demo OTP:{' '}
                          <strong className="text-[#E57054] font-mono tracking-wider tabular-nums">
                            {generatedOtp}
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setOtpInput(generatedOtp);
                            setErrorMsg(null);
                          }}
                          className="text-xs font-bold text-[#E57054] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Auto-fill
                        </button>
                      </div>
                    )}

                    {/* Row 2: Name * */}
                    <div className="pb-2.5 border-b border-slate-300 focus-within:border-[#E57054] transition-colors">
                      <input
                        type="text"
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        placeholder={namePlaceholder}
                        aria-label="Full name"
                        required
                        className="w-full bg-transparent text-sm sm:text-base text-[#1E232B] placeholder:text-[#7A8491] focus:outline-none"
                      />
                    </div>

                    {/* Row 3: OTP */}
                    <div className="pb-2.5 border-b border-slate-300 focus-within:border-[#E57054] transition-colors">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => {
                          setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                          if (errorMsg) setErrorMsg(null);
                        }}
                        placeholder={otpPlaceholder}
                        aria-label="One-time verification code"
                        className="w-full bg-transparent text-sm sm:text-base text-[#1E232B] placeholder:text-[#7A8491] focus:outline-none tabular-nums"
                      />
                    </div>

                    {errorMsg && (
                      <p role="alert" className="text-xs font-medium text-red-600">
                        {errorMsg}
                      </p>
                    )}

                    {/* Centered Submit CTA matching reference */}
                    <div className="pt-2 flex justify-center">
                      <button
                        type="submit"
                        className={`min-w-[172px] px-8 py-3 rounded-lg text-sm sm:text-base font-semibold text-white transition-all duration-150 cursor-pointer whitespace-nowrap ${
                          isStep1Ready
                            ? 'bg-[#E57054] hover:bg-[#CE5A3E] shadow-[0_8px_20px_rgba(229,112,84,0.28)]'
                            : 'bg-[#F0A393] hover:bg-[#E57054]'
                        }`}
                      >
                        {step1ButtonLabel}
                      </button>
                    </div>
                  </motion.form>
                ) : step === 2 ? (
                  <motion.form
                    key="step-2"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    onSubmit={handleStep2Submit}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#2A2D34]">
                        {step2Heading}
                      </h3>
                      <p className="text-xs text-[#6B7280] mt-1">
                        Select what you want our counsellor to walk you through.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#4A4E57]">
                        Area of Interest
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {preferenceOptions.map((option) => {
                          const active = selectedPreference === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setSelectedPreference(option)}
                              className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#E57054] bg-[#FFF5F3] text-[#C55034] font-semibold'
                                  : 'border-slate-200 bg-white text-[#3F444E] hover:border-[#E57054]/45'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <span className="block text-xs font-semibold text-[#4A4E57]">
                          Preferred Mode
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {(['Call', 'WhatsApp'] as PreferredContactMethod[]).map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setContactMode(mode)}
                              className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                                contactMode === mode
                                  ? 'border-[#E57054] bg-[#FFF5F3] text-[#C55034]'
                                  : 'border-slate-200 text-[#4A4E57] hover:border-[#E57054]/40'
                              }`}
                            >
                              {mode}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="need-help-slot"
                          className="block text-xs font-semibold text-[#4A4E57]"
                        >
                          Preferred Time Slot
                        </label>
                        <select
                          id="need-help-slot"
                          value={selectedSlot}
                          onChange={(e) => setSelectedSlot(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-[#1E232B] focus:outline-none focus:border-[#E57054]"
                        >
                          {callbackSlots.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 text-xs sm:text-sm font-semibold text-[#4A4E57] hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        className="min-w-[152px] px-6 py-2.5 rounded-lg bg-[#E57054] hover:bg-[#CE5A3E] text-white text-sm font-semibold shadow-[0_8px_20px_rgba(229,112,84,0.25)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Continue
                      </button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.form
                    key="step-3"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    onSubmit={handleFinalSubmit}
                    className="space-y-5"
                  >
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#2A2D34]">
                        {step3Heading}
                      </h3>
                      <p className="text-xs text-[#6B7280] mt-1">
                        Helps our mentor tailor the session to your experience level.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[#4A4E57]">
                        Current Profile
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {backgroundOptions.map((bg) => {
                          const active = selectedBackground === bg;
                          return (
                            <button
                              key={bg}
                              type="button"
                              onClick={() => setSelectedBackground(bg)}
                              className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#E57054] bg-[#FFF5F3] text-[#C55034] font-semibold'
                                  : 'border-slate-200 bg-white text-[#3F444E] hover:border-[#E57054]/45'
                              }`}
                            >
                              {bg}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="pb-2 border-b border-slate-300 focus-within:border-[#E57054] transition-colors">
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="City (optional)"
                          aria-label="City"
                          className="w-full bg-transparent text-sm text-[#1E232B] placeholder:text-[#7A8491] focus:outline-none"
                        />
                      </div>
                      <div className="pb-2 border-b border-slate-300 focus-within:border-[#E57054] transition-colors">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Email address (optional)"
                          aria-label="Email address"
                          className="w-full bg-transparent text-sm text-[#1E232B] placeholder:text-[#7A8491] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="pb-2 border-b border-slate-300 focus-within:border-[#E57054] transition-colors">
                      <input
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Any specific question or goal? (optional)"
                        aria-label="Specific question or goal"
                        className="w-full bg-transparent text-sm text-[#1E232B] placeholder:text-[#7A8491] focus:outline-none"
                      />
                    </div>

                    {errorMsg && (
                      <p role="alert" className="text-xs font-medium text-red-600">
                        {errorMsg}
                      </p>
                    )}

                    <div className="pt-2 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 text-xs sm:text-sm font-semibold text-[#4A4E57] hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-2 min-w-[172px] px-6 py-2.5 rounded-lg bg-[#E57054] hover:bg-[#CE5A3E] disabled:opacity-65 text-white text-sm font-semibold shadow-[0_8px_20px_rgba(229,112,84,0.28)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {isSubmitting && (
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        )}
                        <span>{isSubmitting ? 'Submitting...' : finalButtonLabel}</span>
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
