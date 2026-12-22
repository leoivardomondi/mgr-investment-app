import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { INITIAL_POLICIES } from '../data/initialData';
import {
  KENYA_MMF_BENCHMARKS_2025,
  CBK_MACRO_INDICATORS,
  MANSA_X_FACT_SHEET,
  COMMITTEE_TARGET_ALLOCATION,
  MEMBER_RESEARCH_PORTFOLIOS,
  MGR_OFFICIAL_IPS_POLICY,
  CEO_DIVERSIFICATION_DIRECTIVE
} from '../data/benchmarkFinancialData';
import {
  ShieldCheck,
  Landmark,
  Lock,
  Users,
  ArrowRight,
  CheckCircle2,
  Calculator,
  FileText,
  Scale,
  Smartphone,
  Copy,
  Check,
  Menu,
  X,
  Building2,
  BookOpen,
  Sparkles,
  AlertCircle,
  Clock,
  Wallet,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const HERO_SLIDES = [
  {
    src: './images/nairobi_cbd_skyline_real.jpg',
    label: 'Nairobi CBD & KICC Skyline'
  },
  {
    src: './images/nairobi_cbd_panorama_real.jpg',
    label: 'Nairobi Financial Core & Expressway'
  },
  {
    src: './images/nairobi_upper_hill_real.jpg',
    label: 'Upper Hill Financial District, Nairobi'
  },
  {
    src: './images/nairobi_uhuru_park_real.jpg',
    label: 'Uhuru Park & Central Nairobi'
  }
];

const formatKES = (amount) =>
  `KES ${Math.round(Number(amount) || 0).toLocaleString('en-KE')}`;

const REG_FEE_KES = 1000;
const ETICA_PAYBILL = '4096483';
const ETICA_ACCOUNT = '34236M';

// Strip internal shilling balances from public status labels so club ledger totals remain inside the authenticated portal
const sanitizePublicStatus = (statusStr = '') =>
  statusStr.replace(/\s*\(KES[^)]*\)/gi, '').trim();

const sanitizePublicInstruments = (str = '') =>
  str.replace(/\s*\(Current:[^)]*\)/gi, '').replace(/\s*\(KES[^)]*\)/gi, '').trim();

export default function PublicWebsiteView({ onOpenPortalLogin, onOpenPortalSignup }) {
  const { policies, addProspect } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  useEffect(() => {
    if (heroPaused) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [heroPaused]);

  // Derive real MGR rates directly from internal benchmarkFinancialData.js
  const eticaBenchmark = useMemo(
    () =>
      KENYA_MMF_BENCHMARKS_2025.find((item) => item.tag === 'MGR Portfolio') || {
        grossRate: 13.04,
        netReturn: 11.08
      },
    []
  );

  const latestMansaXReturn = useMemo(() => {
    const list = MANSA_X_FACT_SHEET.historicalReturns || [];
    return list.length > 0 ? list[list.length - 1] : { year: '2026 Q3', netReturn: 20.0 };
  }, []);

  const blendedTargetRate = useMemo(() => {
    const weighted = (COMMITTEE_TARGET_ALLOCATION.buckets || []).reduce(
      (sum, bucket) => sum + ((bucket.targetPercent || 0) / 100) * (bucket.midYield || 0),
      0
    );
    return Number(weighted.toFixed(2));
  }, []);

  const scenarios = useMemo(
    () => [
      {
        id: 'etica',
        label: 'Etica MMF (Net)',
        rate: eticaBenchmark.netReturn / 100,
        note: `${eticaBenchmark.grossRate}% gross / ${eticaBenchmark.netReturn}% net after 15% WHT`
      },
      {
        id: 'target_mix',
        label: 'MGR 70/28/2 Mix',
        rate: blendedTargetRate / 100,
        note: `Weighted target across ${COMMITTEE_TARGET_ALLOCATION.buckets.length} treasury buckets`
      },
      {
        id: 'mansa_x',
        label: `Mansa-X (${latestMansaXReturn.year})`,
        rate: latestMansaXReturn.netReturn / 100,
        note: `${latestMansaXReturn.netReturn.toFixed(2)}% net annualized benchmark`
      }
    ],
    [eticaBenchmark, blendedTargetRate, latestMansaXReturn]
  );

  const activePolicies = useMemo(() => {
    const list = Array.isArray(policies) && policies.length > 0 ? policies : INITIAL_POLICIES;
    return list.filter((p) => p.active !== false);
  }, [policies]);

  const faqItems = useMemo(
    () => [
      {
        q: 'Is MGR Investment Club a SACCO or a public investment fund?',
        a: 'No. MGR is a private Kenyan investment club (chama) accumulating its KES 1,000 registration pool toward formal registration. We do not solicit public deposits like a SACCO or unit trust—instead, admitted members pool capital collectively into CMA-regulated institutional vehicles including Mansa-X Special Fund (SIB) and Etica Capital Money Market Fund.'
      },
      {
        q: 'What is required to become an approved MGR member?',
        a: 'Under Policy POL-001, new member approval is granted after depositing the mandatory non-refundable KES 1,000 registration fee into the Group Account (via Etica Capital MMF or Equity Bank). Until verified by the Executive Committee, applicants remain in Pending Approval status. Once verified, you receive your official Membership ID, voting rights, and borrowing eligibility.'
      },
      {
        q: 'Is there a high minimum share capital buy-in to start?',
        a: 'No. Beyond the one-time non-refundable KES 1,000 registration fee, members contribute share capital at their own pace into the club treasury accounts and build their proportional equity stake over time.'
      },
      {
        q: 'How does the 80% share-backed loan facility work?',
        a: 'Under Policy POL-002, any approved member may borrow up to 80% of their active shareholding in the group. A mandatory 10% interest is charged on the borrowed principal and credited directly to the Group Account to boost collective reserves. Under Policy POL-003, peer-to-peer liquid loans are also backed directly by member share collateral with zero club default risk.'
      },
      {
        q: 'Where are club funds held and why Equity Bank?',
        a: `Club capital is guided by our 70% Mansa-X Special Fund, 28% Etica Capital MMF, and 2% operational clearing allocation. ${MGR_OFFICIAL_IPS_POLICY.bankPolicy.rationale}`
      },
      {
        q: 'How are yields calculated and distributed when new members join?',
        a: 'Every deposit is recorded with its exact date and M-Pesa confirmation SMS for quarterly yield attribution. Members who join after a closed quarter only accrue yields from active holding periods going forward, keeping returns fair for all shareholders.'
      },
      {
        q: 'How is member privacy and KYC data protected?',
        a: 'MGR follows the Kenya Data Protection Act 2019. Individual member share balances and deposit histories are hidden from peer members, and KYC identity files (National ID, KRA PIN, passport photo) are locked behind a member-generated 24-hour expiring 4-digit PIN.'
      }
    ],
    []
  );

  // Interactive Wealth & 80% Credit Simulator State (grounded in flexible MGR deposits)
  const [initialShares, setInitialShares] = useState(10000);
  const [monthlyDeposit, setMonthlyDeposit] = useState(5000);
  const [years, setYears] = useState(3);
  const [scenarioId, setScenarioId] = useState('target_mix');

  // Copy feedback for Deposit Channels
  const [copiedKey, setCopiedKey] = useState('');

  // Prospective Member Application Form (wired directly to AppContext.addProspect)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    recruiter: '',
    preferredChannel: 'Etica Capital MMF',
    plannedMonthly: '5000',
    termsAgreed: false
  });
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [submittedProspect, setSubmittedProspect] = useState(null);

  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const termsInputRef = useRef(null);

  // Compounding calculation (monthly compounding)
  const activeScenario = scenarios.find((s) => s.id === scenarioId) || scenarios[1];
  const monthlyRate = activeScenario.rate / 12;
  const totalMonths = years * 12;
  const futureInitial = initialShares * Math.pow(1 + monthlyRate, totalMonths);
  const futureMonthly =
    monthlyRate > 0
      ? monthlyDeposit * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate)
      : monthlyDeposit * totalMonths;
  const projectedValue = futureInitial + futureMonthly;
  const totalPrincipal = initialShares + monthlyDeposit * totalMonths;
  const estimatedYield = Math.max(0, projectedValue - totalPrincipal);
  const emergencyLoanLimit = projectedValue * 0.8;
  const loanInterestToGroup = emergencyLoanLimit * 0.1;
  const principalPct =
    projectedValue > 0 ? Math.min(100, Math.round((totalPrincipal / projectedValue) * 100)) : 100;

  const handleCopy = (key, text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(''), 2000);
  };

  const validateField = (field, value) => {
    if (field === 'fullName') {
      if (!value.trim() || value.trim().length < 3) {
        return 'Enter your full legal name as shown on your National ID.';
      }
    }
    if (field === 'email') {
      if (!value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        return 'Enter a valid email address for onboarding updates.';
      }
    }
    if (field === 'phone') {
      const cleaned = value.replace(/[\s-]/g, '');
      if (!cleaned || !/^(\+?254|0)[17]\d{8}$/.test(cleaned)) {
        return 'Enter a valid Kenyan mobile number (e.g. 07XX XXX XXX or +2547XXXXXXXX).';
      }
    }
    if (field === 'termsAgreed') {
      if (!value) {
        return 'Confirm you understand Policy POL-001 (KES 1,000 registration fee) and Kenya DPA 2019.';
      }
    }
    return '';
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      const nextErr = validateField(field, value);
      if (!nextErr) {
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy[field];
          return copy;
        });
      }
    }
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, formData[field]);
    setErrors((prev) => {
      const copy = { ...prev };
      if (err) copy[field] = err;
      else delete copy[field];
      return copy;
    });
  };

  const handleApplicationSubmit = (e) => {
    e.preventDefault();
    const fieldsToCheck = ['fullName', 'email', 'phone', 'termsAgreed'];
    const newErrors = {};
    for (const f of fieldsToCheck) {
      const err = validateField(f, formData[f]);
      if (err) newErrors[f] = err;
    }

    setTouched({
      fullName: true,
      email: true,
      phone: true,
      termsAgreed: true
    });
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      const firstInvalidKey = fieldsToCheck.find((f) => newErrors[f]);
      const refMap = {
        fullName: nameInputRef,
        email: emailInputRef,
        phone: phoneInputRef,
        termsAgreed: termsInputRef
      };
      refMap[firstInvalidKey]?.current?.focus();
      return;
    }

    // Record directly into MGR's live Recruitment & Prospect Pipeline (AppContext.addProspect)
    if (typeof addProspect === 'function') {
      addProspect({
        name: formData.fullName.trim(),
        recruiter: formData.recruiter.trim() || 'Website Application',
        recruiterId: 'WEB',
        status: 'Pending Reg Fee (KES 1,000)',
        phone: formData.phone.trim(),
        expectedDepositChannel: formData.preferredChannel,
        notes: `Email: ${formData.email.trim()} | Planned Monthly: KES ${Number(formData.plannedMonthly || 0).toLocaleString('en-KE')}`
      });
    }

    setSubmittedProspect({
      name: formData.fullName.trim(),
      channel: formData.preferredChannel
    });
  };

  const jumpToApplicationWithCalculator = () => {
    setFormData((prev) => ({ ...prev, plannedMonthly: String(monthlyDeposit) }));
    const el = document.getElementById('apply');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const navLinks = [
    { href: '#strategy', label: 'Strategy' },
    { href: '#calculator', label: 'Calculator' },
    { href: '#governance', label: 'Policies' },
    { href: '#membership', label: 'Join' },
    { href: '#deposits', label: 'Deposits' },
    { href: '#faq', label: 'FAQ' }
  ];

  const bucketColors = ['#1D3B2A', '#9A5B25', '#2B546A'];

  return (
    <div className="min-h-screen w-full bg-[var(--bg-canvas)] text-[#231F1C] flex flex-col selection:bg-[var(--brand-primary)] selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#1D3B2A] focus:text-white focus:rounded-md focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Sticky Editorial Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FCFBF8]/95 backdrop-blur-md border-b border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
          <a
            href="#"
            className="flex items-center gap-3 min-w-0 focus-visible:outline-2 focus-visible:outline-[#1D3B2A] focus-visible:outline-offset-2 rounded-md"
          >
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-sm ring-2 ring-[#C5A059]/60 flex items-center justify-center shrink-0 overflow-hidden bg-[#1D3B2A]">
              <img
                src="./mgr-crest.svg"
                alt="MGR Investment Club Official Crest"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="font-editorial font-bold text-base sm:text-lg tracking-tight text-[#1D3B2A] leading-none">
                MGR INVESTMENT CLUB
              </div>
              <div className="text-[11px] text-[#6A6258] font-medium tracking-wide uppercase mt-0.5 truncate">
                Private Investment Group • Kenya
              </div>
            </div>
          </a>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-semibold text-[#433D36] hover:text-[#1D3B2A] transition-colors py-1"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenPortalLogin}
              className="px-3.5 py-2 rounded-md border border-[#1D3B2A]/30 text-[#1D3B2A] hover:bg-[#EBF0EC] text-xs sm:text-sm font-bold transition cursor-pointer min-h-[40px] flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Member Portal</span>
            </button>
            <a
              href="#apply"
              className="px-4 py-2 rounded-md bg-[#1D3B2A] hover:bg-[#142A1E] text-white text-xs sm:text-sm font-bold transition min-h-[40px] flex items-center gap-1.5 shadow-xs"
            >
              <span>Apply to Join</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 rounded-md border border-[var(--border-hairline)] text-[#1D3B2A] hover:bg-[#EAE3D2] cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[var(--border-hairline)] bg-[#FCFBF8] px-4 py-4 space-y-3">
            <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-md text-sm font-semibold text-[#231F1C] hover:bg-[#EAE3D2]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="pt-2 border-t border-[var(--border-hairline)] grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenPortalLogin();
                }}
                className="py-2.5 px-3 rounded-md border border-[#1D3B2A] text-[#1D3B2A] font-bold text-sm text-center cursor-pointer min-h-[44px]"
              >
                Member Login
              </button>
              <a
                href="#apply"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-md bg-[#1D3B2A] text-white font-bold text-sm text-center min-h-[44px] flex items-center justify-center"
              >
                Apply to Join
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {/* =================================================================
            1. HERO SECTION — CLEAR NAIROBI PHOTO CAROUSEL BACKDROP
            ================================================================= */}
        <section
          className="relative bg-[#142A1E] text-white border-b-4 border-[#9A5B25] overflow-hidden"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          aria-label="MGR Investment Club overview"
        >
          {/* Cross-fading Real Nairobi Photography Carousel */}
          {HERO_SLIDES.map((slide, index) => (
            <img
              key={slide.src}
              src={slide.src}
              alt=""
              aria-hidden="true"
              fetchPriority={index === 0 ? 'high' : 'auto'}
              className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none transition-opacity duration-1000 ${
                index === heroSlideIdx ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          {/* Balanced Directional Scrim: keeps text crisp while showing clear Nairobi photography */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#12261B]/80 via-[#1D3B2A]/50 to-[#12261B]/30 pointer-events-none"
          />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full shadow-lg ring-2 ring-[#F3DEC0]/75 overflow-hidden bg-[#1D3B2A] shrink-0">
                    <img
                      src="./mgr-crest.svg"
                      alt="MGR Investment Club Official Crest"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/35 backdrop-blur-xs border border-white/20 text-[11px] font-bold uppercase tracking-wider text-[#F3DEC0]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#F3DEC0]" />
                      <span>Private Kenyan Investment Club • Audited Double-Entry Ledger</span>
                    </div>
                    <p className="text-xs font-mono-num uppercase tracking-widest text-white/85">
                      MGR Investment Group • Est. 2026 • Republic of Kenya
                    </p>
                  </div>
                </div>

                <h1 className="font-editorial text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.1] tracking-tight text-white">
                  Disciplined Collective Wealth. Institutional Governance.
                </h1>

                <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
                  MGR Investment Club is <strong className="text-[#F3DEC0]">not a SACCO</strong>—we are a private Kenyan investment group channeling member share capital into{' '}
                  <strong className="text-white">CMA-regulated institutional funds</strong> ({MANSA_X_FACT_SHEET.fundName} &amp; Etica Capital MMF), backed by double-entry accounting, 80% share-backed member credit, and live portal transparency.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#apply"
                    className="px-6 py-3.5 rounded-md bg-[#C5A059] hover:bg-[#B28B44] text-[#142A1E] font-bold text-sm sm:text-base transition flex items-center gap-2 min-h-[48px] shadow-sm"
                  >
                    <span>Apply for Membership</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={onOpenPortalLogin}
                    className="px-5 py-3.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm sm:text-base transition flex items-center gap-2 cursor-pointer min-h-[48px]"
                  >
                    <Lock className="w-4 h-4 text-[#F3DEC0]" />
                    <span>Member Portal Login</span>
                  </button>
                  <a
                    href="#calculator"
                    className="px-3 py-2 text-sm font-semibold text-[#F3DEC0] hover:text-white underline underline-offset-4 transition"
                  >
                    Simulate your returns ↓
                  </a>
                </div>

                <div className="pt-4 border-t border-white/15 flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/75">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C5A059]" />
                    KES {REG_FEE_KES.toLocaleString('en-KE')} Registration Fee (POL-001)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C5A059]" />
                    Kenya DPA 2019 Privacy Vault
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C5A059]" />
                    Installable Android &amp; iOS Member App
                  </span>
                </div>
              </div>

              {/* Right Institutional Allocation Passbook Card (from COMMITTEE_TARGET_ALLOCATION) */}
              <div className="lg:col-span-5">
                <div className="bg-[#FCFBF8] text-[#231F1C] rounded-lg border border-[#D6CEBE] p-5 sm:p-6 shadow-xl">
                  <div className="flex items-center justify-between pb-4 border-b border-[#EAE3D2]">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A5B25]">
                        Executive Committee Target Allocation
                      </p>
                      <h2 className="font-editorial text-xl font-bold text-[#1D3B2A] mt-0.5">
                        Strategic Treasury Mandate
                      </h2>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-[#EBF0EC] border border-[#C4D4C8] text-[#1D3B2A] font-mono-num text-xs font-bold">
                      70 / 28 / 2
                    </span>
                  </div>

                  <div className="space-y-4 py-5">
                    {COMMITTEE_TARGET_ALLOCATION.buckets.map((bucket, idx) => (
                      <div key={bucket.assetClass}>
                        <div className="flex items-baseline justify-between text-sm mb-1 gap-2">
                          <span className="font-bold text-[#1D3B2A]">{bucket.assetClass}</span>
                          <span className="font-mono-num font-bold text-[#1D3B2A] shrink-0">
                            {bucket.targetPercent}%
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-[#EAE3D2] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(bucket.targetPercent, 5)}%`,
                              backgroundColor: bucketColors[idx % bucketColors.length]
                            }}
                          />
                        </div>
                        <p className="text-xs text-[#6A6258] mt-1">
                          {sanitizePublicInstruments(bucket.instruments)} •{' '}
                          <strong className="text-[#433D36]">{bucket.projectedNetYield}</strong>
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Real Internal MGR Benchmarks */}
                  <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#EAE3D2] text-center">
                    <div className="p-2.5 rounded bg-[#F4EFE4]">
                      <div className="font-mono-num text-base sm:text-lg font-bold text-[#1D3B2A]">
                        KES {REG_FEE_KES.toLocaleString('en-KE')}
                      </div>
                      <div className="text-[11px] text-[#6A6258] leading-tight mt-0.5">Reg. Fee (POL-001)</div>
                    </div>
                    <div className="p-2.5 rounded bg-[#F4EFE4]">
                      <div className="font-mono-num text-base sm:text-lg font-bold text-[#1D3B2A]">80%</div>
                      <div className="text-[11px] text-[#6A6258] leading-tight mt-0.5">Loan Limit (10% Int.)</div>
                    </div>
                    <div className="p-2.5 rounded bg-[#F4EFE4]">
                      <div className="font-mono-num text-base sm:text-lg font-bold text-[#1D3B2A]">
                        {blendedTargetRate.toFixed(1)}%
                      </div>
                      <div className="text-[11px] text-[#6A6258] leading-tight mt-0.5">Blended Target*</div>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#7A7166] mt-3 leading-snug">
                    *Based on MGR&apos;s internal benchmark data ({CBK_MACRO_INDICATORS.publishedDate}). Underlying fund yields fluctuate with market conditions and are not guaranteed.
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Carousel Controls & Location Caption */}
            <div className="mt-8 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-xs border border-white/20 text-xs text-white/95">
                <span className="w-2 h-2 rounded-full bg-[#C5A059]" aria-hidden="true" />
                <span className="font-semibold">{HERO_SLIDES[heroSlideIdx].label}</span>
                <span className="font-mono-num text-white/70">
                  {heroSlideIdx + 1}/{HERO_SLIDES.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHeroSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                  aria-label="Previous Nairobi photo"
                  className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 border border-white/25 text-white flex items-center justify-center cursor-pointer transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5 px-1" role="tablist" aria-label="Hero background slides">
                  {HERO_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.src}
                      type="button"
                      role="tab"
                      aria-selected={idx === heroSlideIdx}
                      aria-label={`Show ${slide.label}`}
                      onClick={() => setHeroSlideIdx(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === heroSlideIdx ? 'w-6 bg-[#C5A059]' : 'w-2 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setHeroSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                  aria-label="Next Nairobi photo"
                  className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 border border-white/25 text-white flex items-center justify-center cursor-pointer transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            2. WHY MGR — FOUR CORE SAFEGUARDS FROM INTERNAL POLICIES
            ================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-[#9A5B25]">
                Built for Serious Kenyan Investors
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#1D3B2A]">
                Why members choose MGR over informal chamas
              </h2>
              <p className="text-sm sm:text-base text-[#524B42] leading-relaxed">
                MGR replaces informal spreadsheets and unverified WhatsApp records with a double-entry financial operating system, CMA-regulated fund custody, and member-controlled privacy.
              </p>
            </div>
            <figure className="lg:col-span-6">
              <div className="rounded-lg overflow-hidden border border-[var(--border-hairline)] shadow-md bg-[#1D3B2A]">
                <img
                  src="./images/kenya_chama_self_help_group.jpg"
                  alt="Kenyan investor consulting with a financial advisor at Standard Investment Bank (SIB) in Nairobi"
                  loading="lazy"
                  className="w-full h-56 sm:h-68 object-cover object-center"
                />
              </div>
              <figcaption className="text-[11px] text-[#6A6258] mt-2 flex items-center justify-between">
                <span>Direct institutional access through CMA-regulated Kenyan fund managers (SIB)</span>
                <span className="font-mono-num uppercase text-[#9A5B25]">Nairobi, Kenya</span>
              </figcaption>
            </figure>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
            <article className="bank-card p-5 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-md bg-[#EBF0EC] text-[#1D3B2A] flex items-center justify-center mb-4">
                  <Landmark className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-lg font-bold text-[#1D3B2A]">
                  Institutional Custody
                </h3>
                <p className="text-sm text-[#524B42] mt-2 leading-relaxed">
                  Funds are placed in CMA-regulated vehicles ({MANSA_X_FACT_SHEET.fundName} &amp; Etica Capital MMF) with operational clearing via {MGR_OFFICIAL_IPS_POLICY.bankPolicy.bankName}.
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-[#EAE3D2] text-xs font-mono-num font-bold text-[#9A5B25]">
                CMA-REGULATED CUSTODIANS
              </div>
            </article>

            <article className="bank-card p-5 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-md bg-[#FAF3E8] text-[#9A5B25] flex items-center justify-center mb-4">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-lg font-bold text-[#1D3B2A]">
                  Live Double-Entry Ledger
                </h3>
                <p className="text-sm text-[#524B42] mt-2 leading-relaxed">
                  Track your exact shareholding, quarterly attributed deposits, and prorated MMF/special-fund yields in real time inside the Member Portal.
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-[#EAE3D2] text-xs font-mono-num font-bold text-[#9A5B25]">
                REAL-TIME AUDIT TRAIL
              </div>
            </article>

            <article className="bank-card p-5 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-md bg-[#EBF0EC] text-[#1D3B2A] flex items-center justify-center mb-4">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-lg font-bold text-[#1D3B2A]">
                  24-Hr PIN KYC Vault
                </h3>
                <p className="text-sm text-[#524B42] mt-2 leading-relaxed">
                  Peer balances are hidden under Kenya DPA 2019. Even executives cannot inspect your National ID or KRA PIN without your temporary 24-hour authorization PIN.
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-[#EAE3D2] text-xs font-mono-num font-bold text-[#9A5B25]">
                KENYA DPA 2019 COMPLIANT
              </div>
            </article>

            <article className="bank-card p-5 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-md bg-[#FAF3E8] text-[#9A5B25] flex items-center justify-center mb-4">
                  <Scale className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-lg font-bold text-[#1D3B2A]">
                  80% Share-Backed Credit
                </h3>
                <p className="text-sm text-[#524B42] mt-2 leading-relaxed">
                  Borrow up to 80% of your shareholding at 10% interest credited directly to the Group Account (POL-002), or via collateralized peer-to-peer liquidity (POL-003).
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-[#EAE3D2] text-xs font-mono-num font-bold text-[#9A5B25]">
                ZERO CLUB DEFAULT RISK
              </div>
            </article>
          </div>
        </section>

        {/* =================================================================
            3. INTERACTIVE SIMULATOR (DRIVEN BY INTERNAL BENCHMARK DATA)
            ================================================================= */}
        <section id="calculator" className="bg-[#EAE3D2]/70 border-y border-[var(--border-hairline)] py-14 sm:py-18 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#9A5B25] flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5" />
                  <span>MGR Benchmark Simulator</span>
                </p>
                <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#1D3B2A] mt-1.5">
                  Model your share growth &amp; 80% loan capacity
                </h2>
              </div>
              <p className="text-sm text-[#524B42] max-w-md">
                Powered directly by MGR&apos;s tracked CMA fund benchmarks (Etica MMF, Mansa-X Special Fund, and CBK macro indicators).
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 bank-card p-5 sm:p-7 space-y-6">
                {/* Initial Share Deposit */}
                <div>
                  <div className="flex items-baseline justify-between mb-2">
                    <label htmlFor="calc-initial" className="text-sm font-bold text-[#1D3B2A]">
                      Starting Share Capital (after KES 1,000 reg. fee)
                    </label>
                    <span className="font-mono-num text-base font-bold text-[#1D3B2A] bg-[#EBF0EC] px-2.5 py-0.5 rounded">
                      {formatKES(initialShares)}
                    </span>
                  </div>
                  <input
                    id="calc-initial"
                    type="range"
                    min={0}
                    max={500000}
                    step={5000}
                    value={initialShares}
                    onChange={(e) => setInitialShares(Number(e.target.value))}
                    className="w-full accent-[#1D3B2A] cursor-pointer h-2"
                  />
                  <div className="flex justify-between text-[11px] font-mono-num text-[#6A6258] mt-1">
                    <span>KES 0</span>
                    <span>KES 250,000</span>
                    <span>KES 500,000</span>
                  </div>
                </div>

                {/* Monthly Contribution */}
                <div>
                  <div className="flex items-baseline justify-between mb-2">
                    <label htmlFor="calc-monthly" className="text-sm font-bold text-[#1D3B2A]">
                      Monthly Share Contribution
                    </label>
                    <span className="font-mono-num text-base font-bold text-[#1D3B2A] bg-[#EBF0EC] px-2.5 py-0.5 rounded">
                      {formatKES(monthlyDeposit)} / mo
                    </span>
                  </div>
                  <input
                    id="calc-monthly"
                    type="range"
                    min={1000}
                    max={100000}
                    step={1000}
                    value={monthlyDeposit}
                    onChange={(e) => setMonthlyDeposit(Number(e.target.value))}
                    className="w-full accent-[#1D3B2A] cursor-pointer h-2"
                  />
                  <div className="flex flex-wrap gap-2 mt-2.5">
                    {[2000, 5000, 10000, 20000, 50000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setMonthlyDeposit(preset)}
                        className={`px-2.5 py-1 rounded text-xs font-mono-num font-bold border transition cursor-pointer ${
                          monthlyDeposit === preset
                            ? 'bg-[#1D3B2A] text-white border-[#1D3B2A]'
                            : 'bg-[#F4EFE4] text-[#433D36] border-[#D6CEBE] hover:border-[#1D3B2A]'
                        }`}
                      >
                        {formatKES(preset)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Horizon */}
                <div>
                  <div className="flex items-baseline justify-between mb-2">
                    <label htmlFor="calc-years" className="text-sm font-bold text-[#1D3B2A]">
                      Compounding Horizon
                    </label>
                    <span className="font-mono-num text-base font-bold text-[#1D3B2A] bg-[#EBF0EC] px-2.5 py-0.5 rounded">
                      {years} {years === 1 ? 'Year' : 'Years'}
                    </span>
                  </div>
                  <input
                    id="calc-years"
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                    className="w-full accent-[#1D3B2A] cursor-pointer h-2"
                  />
                  <div className="flex justify-between text-[11px] font-mono-num text-[#6A6258] mt-1">
                    <span>1 Yr</span>
                    <span>5 Yrs</span>
                    <span>10 Yrs</span>
                  </div>
                </div>

                {/* MGR Internal Yield Scenarios */}
                <fieldset className="pt-1">
                  <legend className="text-sm font-bold text-[#1D3B2A] mb-2.5">
                    MGR Tracked Benchmark Rate
                  </legend>
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    {scenarios.map((s) => {
                      const active = scenarioId === s.id;
                      return (
                        <label
                          key={s.id}
                          className={`p-3 rounded-md border cursor-pointer transition flex flex-col gap-1 ${
                            active
                              ? 'bg-[#EBF0EC] border-[#1D3B2A] ring-1 ring-[#1D3B2A]'
                              : 'bg-[#FCFBF8] border-[#D6CEBE] hover:border-[#9A5B25]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="yield_scenario"
                              value={s.id}
                              checked={active}
                              onChange={() => setScenarioId(s.id)}
                              className="accent-[#1D3B2A]"
                            />
                            <span className="text-xs font-bold text-[#1D3B2A]">{s.label}</span>
                          </div>
                          <span className="font-mono-num text-sm font-bold text-[#9A5B25]">
                            {(s.rate * 100).toFixed(2)}% p.a.
                          </span>
                          <span className="text-[11px] text-[#6A6258] leading-snug">{s.note}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {/* CBK Macro Reference Strip (from CBK_MACRO_INDICATORS) */}
                <div className="p-3 rounded-md bg-[#F4EFE4] border border-[#D6CEBE] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#1D3B2A]">
                    CBK &amp; Market Reference ({CBK_MACRO_INDICATORS.publishedDate}):
                  </span>
                  <div className="flex flex-wrap gap-3 font-mono-num text-[#433D36]">
                    <span>Avg MMF Net: <strong>{CBK_MACRO_INDICATORS.averageMmfNet}%</strong></span>
                    <span>91d T-Bill Net: <strong>{CBK_MACRO_INDICATORS.tbill91DayNet}%</strong></span>
                    <span>364d T-Bill Net: <strong>{CBK_MACRO_INDICATORS.tbill364DayNet}%</strong></span>
                  </div>
                </div>
              </div>

              {/* Live Readout Card */}
              <div className="lg:col-span-5 bg-[#1D3B2A] text-white rounded-lg border border-[#142A1E] p-5 sm:p-7 flex flex-col justify-between shadow-lg">
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-white/15 pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#F3DEC0]">
                      Projected Share Value ({years} {years === 1 ? 'Yr' : 'Yrs'})
                    </span>
                    <span className="font-mono-num text-xs text-white/75">
                      {(activeScenario.rate * 100).toFixed(2)}% p.a.
                    </span>
                  </div>

                  <div>
                    <div className="font-mono-num text-3xl sm:text-4xl font-bold text-white tracking-tight">
                      {formatKES(projectedValue)}
                    </div>
                    <p className="text-xs text-white/75 mt-1">
                      Illustrative compounded equity at {activeScenario.label}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="h-3 w-full bg-white/15 rounded-full overflow-hidden flex">
                      <div
                        className="h-full bg-[#F3DEC0]"
                        style={{ width: `${principalPct}%` }}
                        title="Total Contributions"
                      />
                      <div
                        className="h-full bg-[#69B578]"
                        style={{ width: `${100 - principalPct}%` }}
                        title="Estimated Compounded Yield"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="p-3 rounded bg-white/10 border border-white/10">
                        <div className="text-[11px] text-white/75">Total Contributed</div>
                        <div className="font-mono-num text-sm sm:text-base font-bold text-[#F3DEC0] mt-0.5">
                          {formatKES(totalPrincipal)}
                        </div>
                      </div>
                      <div className="p-3 rounded bg-white/10 border border-white/10">
                        <div className="text-[11px] text-white/75">Estimated Yield</div>
                        <div className="font-mono-num text-sm sm:text-base font-bold text-[#9BE2A8] mt-0.5">
                          +{formatKES(estimatedYield)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* POL-002 80% Loan Ceiling & 10% Interest */}
                  <div className="p-3.5 rounded-md bg-[#142A1E] border border-[#C5A059]/40 space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#F3DEC0]">
                        80% Loan Ceiling (POL-002)
                      </div>
                      <div className="font-mono-num text-lg sm:text-xl font-bold text-[#F3DEC0] shrink-0">
                        {formatKES(emergencyLoanLimit)}
                      </div>
                    </div>
                    <p className="text-[11px] text-white/75">
                      10% mandatory loan interest ({formatKES(loanInterestToGroup)} at full limit) is credited directly to the Group Account to grow collective reserves.
                    </p>
                  </div>
                </div>

                <div className="pt-6 space-y-3">
                  <button
                    type="button"
                    onClick={jumpToApplicationWithCalculator}
                    className="w-full py-3.5 px-4 rounded-md bg-[#C5A059] hover:bg-[#B28B44] text-[#142A1E] font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
                  >
                    <span>Apply With This Contribution Plan</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <p className="text-[11px] text-white/65 leading-snug text-center">
                    Illustrative projection using MGR&apos;s internal benchmark rates. Past performance does not guarantee future returns.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            4. CEO DIVERSIFICATION PILLARS & 6 RESEARCH HORIZONS (INTERNAL DATA)
            ================================================================= */}
        <section id="strategy" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 scroll-mt-20">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-widest text-[#9A5B25]">
                Investment Strategy &amp; Diversification Roadmap
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#1D3B2A] mt-2">
                Six-Pillar Institutional Diversification
              </h2>
              <p className="text-sm sm:text-base text-[#524B42] mt-3 leading-relaxed">
                {CEO_DIVERSIFICATION_DIRECTIVE.corePrinciple}
              </p>
            </div>
            <figure className="lg:col-span-5">
              <div className="rounded-lg overflow-hidden border border-[var(--border-hairline)] shadow-sm">
                <img
                  src="./images/nairobi_upper_hill_real.jpg"
                  alt="Upper Hill financial district in Nairobi, Kenya featuring Britam Tower and commercial towers"
                  loading="lazy"
                  className="w-full h-44 sm:h-52 object-cover object-center"
                />
              </div>
              <figcaption className="text-[11px] text-[#6A6258] mt-1.5 flex items-center justify-between">
                <span>Upper Hill, Nairobi • Kenyan Capital Markets (CMA, CBK &amp; NSE)</span>
                <span className="font-mono-num text-[#9A5B25]">6 Pillars</span>
              </figcaption>
            </figure>
          </div>

          {/* 6 Pillars from CEO_DIVERSIFICATION_DIRECTIVE */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
            {CEO_DIVERSIFICATION_DIRECTIVE.pillars.map((pillar) => (
              <article key={pillar.code} className="bank-card bank-card-interactive p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-mono-num font-bold text-[#9A5B25]">
                      {pillar.code}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#EBF0EC] border border-[#C4D4C8] text-[#1D3B2A] text-[11px] font-bold">
                      {sanitizePublicStatus(pillar.status)}
                    </span>
                  </div>
                  <h3 className="font-editorial text-lg font-bold text-[#1D3B2A]">
                    {pillar.institution}
                  </h3>
                  <p className="text-xs font-semibold text-[#6A6258] mt-0.5">{pillar.category}</p>
                  <p className="text-sm text-[#524B42] mt-2.5 leading-relaxed">{pillar.mandate}</p>
                </div>
                <div className="pt-3 mt-4 border-t border-[#EAE3D2] font-mono-num text-xs font-bold text-[#1D3B2A]">
                  Benchmark: {pillar.yieldBenchmark}
                </div>
              </article>
            ))}
          </div>

          {/* Mansa-X Historical Track Record + Member Research Portfolios */}
          <div className="grid lg:grid-cols-12 gap-6 mt-10">
            <div className="lg:col-span-5 bank-card p-5 sm:p-6 bg-[#FCFBF8] space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A5B25]">
                  Anchor Growth Vehicle • {MANSA_X_FACT_SHEET.regulator}
                </p>
                <h3 className="font-editorial text-xl font-bold text-[#1D3B2A] mt-0.5">
                  {MANSA_X_FACT_SHEET.fundName} ({MANSA_X_FACT_SHEET.fundManager})
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
                {MANSA_X_FACT_SHEET.historicalReturns.map((row) => (
                  <div key={row.year} className="p-3 rounded bg-[#F4EFE4] border border-[#D6CEBE]">
                    <div className="text-[11px] font-mono-num text-[#6A6258]">{row.year} Net</div>
                    <div className="font-mono-num text-lg font-bold text-[#1D3B2A]">
                      {row.netReturn.toFixed(2)}%
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#524B42] leading-relaxed">
                {MGR_OFFICIAL_IPS_POLICY.returnOnInvestment.mansaX.yieldNote}
              </p>
            </div>

            <div className="lg:col-span-7 bank-card p-5 sm:p-6 bg-[#FCFBF8] space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A5B25]">
                  Shared Member Financial Literacy
                </p>
                <h3 className="font-editorial text-xl font-bold text-[#1D3B2A] mt-0.5">
                  Six Approved Member Research Portfolios
                </h3>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {MEMBER_RESEARCH_PORTFOLIOS.map((rp) => (
                  <div key={rp.num} className="p-3 rounded bg-[#F4EFE4]/70 border border-[#E5DEC9]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1D3B2A]">
                        {rp.num}. {rp.title}
                      </span>
                      <span className="text-[10px] font-bold text-[#9A5B25] shrink-0">{rp.badge}</span>
                    </div>
                    <p className="text-xs text-[#524B42] mt-1 leading-snug">{rp.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            5. GOVERNANCE & LIVE INTERNAL POLICIES (POL-001 TO POL-006)
            ================================================================= */}
        <section id="governance" className="bg-[#FCFBF8] border-y border-[var(--border-hairline)] py-14 sm:py-18 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 items-start">
              {/* 3-Tier Protocol from MGR_OFFICIAL_IPS_POLICY.ipsWorkflow */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#9A5B25]">
                    Democratic Decision Architecture
                  </p>
                  <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#1D3B2A] mt-2">
                    Three-Tier Ratification Protocol
                  </h2>
                  <p className="text-sm sm:text-base text-[#524B42] mt-2.5 leading-relaxed">
                    Every investment policy, fund reallocation, and governance resolution in MGR passes through three auditable stages:
                  </p>
                </div>

                <ol className="space-y-4">
                  <li className="p-4 rounded-md bg-[#F4EFE4] border border-[#D6CEBE] flex gap-4">
                    <span className="w-8 h-8 rounded-full bg-[#1D3B2A] text-white font-mono-num font-bold text-sm flex items-center justify-center shrink-0">
                      01
                    </span>
                    <div>
                      <h3 className="font-editorial text-base font-bold text-[#1D3B2A]">
                        Tier 1 — Investment Research
                      </h3>
                      <p className="text-sm text-[#524B42] mt-1">
                        {MGR_OFFICIAL_IPS_POLICY.ipsWorkflow.step1}.
                      </p>
                    </div>
                  </li>
                  <li className="p-4 rounded-md bg-[#F4EFE4] border border-[#D6CEBE] flex gap-4">
                    <span className="w-8 h-8 rounded-full bg-[#9A5B25] text-white font-mono-num font-bold text-sm flex items-center justify-center shrink-0">
                      02
                    </span>
                    <div>
                      <h3 className="font-editorial text-base font-bold text-[#1D3B2A]">
                        Tier 2 — Executive Committee Review
                      </h3>
                      <p className="text-sm text-[#524B42] mt-1">
                        {MGR_OFFICIAL_IPS_POLICY.ipsWorkflow.step2}.
                      </p>
                    </div>
                  </li>
                  <li className="p-4 rounded-md bg-[#F4EFE4] border border-[#D6CEBE] flex gap-4">
                    <span className="w-8 h-8 rounded-full bg-[#235337] text-white font-mono-num font-bold text-sm flex items-center justify-center shrink-0">
                      03
                    </span>
                    <div>
                      <h3 className="font-editorial text-base font-bold text-[#1D3B2A]">
                        Tier 3 — General Membership Vote
                      </h3>
                      <p className="text-sm text-[#524B42] mt-1">
                        {MGR_OFFICIAL_IPS_POLICY.ipsWorkflow.step3} inside the Member Portal.
                      </p>
                    </div>
                  </li>
                </ol>
              </div>

              {/* Active Club Policies from AppContext / INITIAL_POLICIES */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-xl font-bold text-[#1D3B2A]">
                    Active Club Policies ({activePolicies.length})
                  </h3>
                  <span className="text-xs font-mono-num text-[#6A6258]">
                    Synced with Member Portal
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  {activePolicies.map((pol) => (
                    <article key={pol.id} className="bank-card p-4 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] font-mono-num font-bold text-[#9A5B25]">
                            {pol.id}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-[#EBF0EC] text-[#1D3B2A]">
                            {pol.category}
                          </span>
                        </div>
                        <h4 className="font-editorial text-base font-bold text-[#1D3B2A] leading-snug">
                          {pol.title}
                        </h4>
                        <p className="text-xs text-[#524B42] mt-1.5 leading-relaxed">
                          {pol.content}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[#F4EFE4] text-[11px] text-[#6A6258] flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#9A5B25] shrink-0" />
                        <span>Effective {pol.dateEffective}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            6. MEMBERSHIP ADMISSION JOURNEY (STRICTLY POL-001)
            ================================================================= */}
        <section id="membership" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 scroll-mt-20">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#9A5B25]">
              Policy POL-001 • Transparent Admission Protocol
            </p>
            <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#1D3B2A] mt-2">
              How to join MGR in four clear steps
            </h2>
            <p className="text-sm sm:text-base text-[#524B42] mt-3 leading-relaxed">
              Every applicant follows the same auditable path—starting with a single KES 1,000 non-refundable registration deposit verified by the Executive Committee.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
            <div className="bank-card p-5">
              <div className="text-xs font-mono-num font-bold text-[#9A5B25] mb-2">STEP 01 • APPLY</div>
              <h3 className="font-editorial text-lg font-bold text-[#1D3B2A]">Submit Your Interest</h3>
              <p className="text-sm text-[#524B42] mt-2 leading-relaxed">
                Complete the prospective member form below (or register with an existing member&apos;s referral link) to enter the Executive Committee recruitment pipeline.
              </p>
            </div>

            <div className="bank-card p-5">
              <div className="text-xs font-mono-num font-bold text-[#9A5B25] mb-2">STEP 02 • REG. FEE</div>
              <h3 className="font-editorial text-lg font-bold text-[#1D3B2A]">Deposit KES 1,000</h3>
              <p className="text-sm text-[#524B42] mt-2 leading-relaxed">
                Remit the mandatory non-refundable <strong>KES 1,000</strong> registration fee to the Group Account (Etica Capital MMF or Equity Bank) and attach your M-Pesa SMS confirmation.
              </p>
            </div>

            <div className="bank-card p-5">
              <div className="text-xs font-mono-num font-bold text-[#9A5B25] mb-2">STEP 03 • APPROVAL</div>
              <h3 className="font-editorial text-lg font-bold text-[#1D3B2A]">Verification &amp; Member ID</h3>
              <p className="text-sm text-[#524B42] mt-2 leading-relaxed">
                Once the Executive Committee verifies your KES 1,000 registration deposit, you are admitted as an approved shareholder with your permanent Membership ID.
              </p>
            </div>

            <div className="bank-card p-5">
              <div className="text-xs font-mono-num font-bold text-[#9A5B25] mb-2">STEP 04 • GROW</div>
              <h3 className="font-editorial text-lg font-bold text-[#1D3B2A]">Save, Vote &amp; Borrow</h3>
              <p className="text-sm text-[#524B42] mt-2 leading-relaxed">
                Build your share capital at your pace, earn quarterly prorated yields, vote on group resolutions, and access up to <strong>80%</strong> share-backed credit.
              </p>
            </div>
          </div>
        </section>

        {/* =================================================================
            7. SEAMLESS DEPOSIT CHANNELS (EXACT INTERNAL PAYBILL & BANK)
            ================================================================= */}
        <section id="deposits" className="bg-[#1D3B2A] text-white py-14 sm:py-16 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-[#F3DEC0] flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5" />
                  <span>Direct Institutional Deposits</span>
                </p>
                <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-white">
                  Deposit via M-Pesa. Reconcile in the Member Portal.
                </h2>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                  Members deposit directly into MGR&apos;s institutional Etica Capital MMF account and log the deposit date plus M-Pesa confirmation SMS inside the Member Portal for quarterly yield attribution and Treasurer verification.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onOpenPortalLogin}
                    className="px-5 py-3 rounded-md bg-[#C5A059] hover:bg-[#B28B44] text-[#142A1E] font-bold text-sm transition cursor-pointer flex items-center gap-2 min-h-[46px]"
                  >
                    <span>Log a Deposit in Member Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenPortalSignup}
                    className="px-5 py-3 rounded-md bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm transition cursor-pointer flex items-center gap-2 min-h-[46px]"
                  >
                    <Smartphone className="w-4 h-4 text-[#F3DEC0]" />
                    <span>Register Directly in Portal</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
                {/* Etica MMF M-Pesa Paybill Card */}
                <div className="rounded-lg bg-white/10 border border-white/20 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#F3DEC0]">
                      M-Pesa Paybill
                    </span>
                    <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-white/10">
                      Etica Capital MMF
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between bg-[#142A1E] px-3 py-2.5 rounded border border-white/10">
                      <div>
                        <div className="text-[10px] uppercase text-white/65">Paybill Number</div>
                        <div className="font-mono-num text-lg font-bold text-white">{ETICA_PAYBILL}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('paybill', ETICA_PAYBILL)}
                        className="p-2 rounded bg-white/10 hover:bg-white/20 text-[#F3DEC0] cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
                        aria-label={`Copy Etica Paybill number ${ETICA_PAYBILL}`}
                      >
                        {copiedKey === 'paybill' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="flex items-center justify-between bg-[#142A1E] px-3 py-2.5 rounded border border-white/10">
                      <div>
                        <div className="text-[10px] uppercase text-white/65">Client Account Code</div>
                        <div className="font-mono-num text-lg font-bold text-white">{ETICA_ACCOUNT}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('account', ETICA_ACCOUNT)}
                        className="p-2 rounded bg-white/10 hover:bg-white/20 text-[#F3DEC0] cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
                        aria-label={`Copy Etica Account code ${ETICA_ACCOUNT}`}
                      >
                        {copiedKey === 'account' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-white/70">
                    Log your exact deposit date and M-Pesa SMS reference in the Member Portal immediately after sending.
                  </p>
                </div>

                {/* Operational Bank Card (from MGR_OFFICIAL_IPS_POLICY.bankPolicy) */}
                <div className="rounded-lg bg-white/10 border border-white/20 p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#F3DEC0]">
                        Operating Bank
                      </span>
                      <Building2 className="w-4 h-4 text-[#F3DEC0]" />
                    </div>
                    <h3 className="font-editorial text-lg font-bold text-white">
                      {MGR_OFFICIAL_IPS_POLICY.bankPolicy.bankName} ({MGR_OFFICIAL_IPS_POLICY.bankPolicy.accountType})
                    </h3>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {MGR_OFFICIAL_IPS_POLICY.bankPolicy.rationale}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/15 flex items-center gap-2 text-xs text-[#F3DEC0]">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>Double-entry reconciled • Quarterly yield attribution</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            8. PROSPECTIVE MEMBER APPLICATION (WIRED TO AppContext.addProspect)
            ================================================================= */}
        <section id="apply" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 scroll-mt-20">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#9A5B25]">
                Membership Recruitment Pipeline
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#1D3B2A]">
                Apply to join MGR Investment Club
              </h2>
              <p className="text-sm sm:text-base text-[#524B42] leading-relaxed">
                Your application goes directly into MGR&apos;s recruitment pipeline for Executive Committee review. You can also register immediately in the Member Portal if you already have a member referral link.
              </p>

              <figure className="rounded-lg overflow-hidden border border-[var(--border-hairline)] bg-[#FCFBF8] shadow-xs">
                <img
                  src="./images/african_family_reunion.jpg"
                  alt="East African family together representing generational wealth and long-term financial security"
                  loading="lazy"
                  className="w-full h-56 sm:h-64 object-cover object-top"
                />
                <figcaption className="px-4 py-2.5 text-xs text-[#524B42] bg-[#FCFBF8] border-t border-[#EAE3D2]">
                  Building lasting generational wealth with clear succession, exit, and member-credit safeguards.
                </figcaption>
              </figure>

              <div className="bank-card p-5 space-y-3 bg-[#FCFBF8]">
                <h3 className="font-editorial text-base font-bold text-[#1D3B2A] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#9A5B25]" />
                  <span>Onboarding Checklist (POL-001)</span>
                </h3>
                <ul className="space-y-2 text-sm text-[#524B42]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#235337] shrink-0 mt-0.5" />
                    <span>Submit your contact details &amp; optional referring member below.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#235337] shrink-0 mt-0.5" />
                    <span>Remit the one-time KES 1,000 non-refundable registration fee.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#235337] shrink-0 mt-0.5" />
                    <span>Receive Executive Committee verification &amp; your permanent Member ID.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7">
              {submittedProspect ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="bank-card p-6 sm:p-8 border-[#235337] bg-[#FCFBF8] space-y-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#E9F2EC] text-[#235337] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-mono-num font-bold uppercase tracking-wider text-[#235337]">
                        Added to MGR Recruitment Pipeline
                      </p>
                      <h3 className="font-editorial text-2xl font-bold text-[#1D3B2A] mt-0.5">
                        Application received, {submittedProspect.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-[#524B42] leading-relaxed">
                    Your details have been logged in the MGR Executive Committee recruitment pipeline with expected registration fee <strong>KES 1,000</strong> via <strong>{submittedProspect.channel}</strong>. You can now proceed directly to the Member Registration Portal to create your login and upload KYC details.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={onOpenPortalSignup}
                      className="px-5 py-3 rounded-md bg-[#1D3B2A] hover:bg-[#142A1E] text-white font-bold text-sm transition cursor-pointer flex items-center gap-2 min-h-[46px]"
                    >
                      <span>Create Member Portal Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmittedProspect(null)}
                      className="px-4 py-3 rounded-md border border-[var(--border-hairline)] text-[#433D36] hover:bg-[#EAE3D2] font-semibold text-sm transition cursor-pointer min-h-[46px]"
                    >
                      Submit Another Application
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleApplicationSubmit}
                  noValidate
                  aria-labelledby="apply-form-heading"
                  className="bank-card p-5 sm:p-7 space-y-5 bg-[#FCFBF8]"
                >
                  <div className="border-b border-[#EAE3D2] pb-3">
                    <h3 id="apply-form-heading" className="font-editorial text-xl font-bold text-[#1D3B2A]">
                      Prospective Member Application
                    </h3>
                    <p className="text-xs text-[#6A6258] mt-1">
                      Fields marked with <span aria-hidden="true">*</span> are required. Protected under Kenya Data Protection Act 2019.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="app-fullname" className="block text-sm font-bold text-[#231F1C]">
                      Full Legal Name <span aria-hidden="true" className="text-[#8C2D27]">*</span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id="app-fullname"
                      name="fullName"
                      type="text"
                      required
                      autoComplete="name"
                      enterKeyHint="next"
                      value={formData.fullName}
                      onChange={(e) => handleFieldChange('fullName', e.target.value)}
                      onBlur={() => handleFieldBlur('fullName')}
                      aria-invalid={Boolean(touched.fullName && errors.fullName)}
                      aria-describedby={errors.fullName ? 'app-fullname-err' : 'app-fullname-hint'}
                      placeholder="Full name as on National ID"
                      className="w-full px-3.5 py-3 rounded-md border border-[#B8AE99] bg-white text-[#231F1C] text-base min-h-[48px] focus-visible:outline-2 focus-visible:outline-[#1D3B2A] focus-visible:outline-offset-1"
                    />
                    {touched.fullName && errors.fullName ? (
                      <p id="app-fullname-err" role="alert" className="text-xs text-[#8C2D27] font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.fullName}</span>
                      </p>
                    ) : (
                      <p id="app-fullname-hint" className="text-xs text-[#6A6258]">
                        Required for member registry and KYC verification.
                      </p>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="app-email" className="block text-sm font-bold text-[#231F1C]">
                        Email Address <span aria-hidden="true" className="text-[#8C2D27]">*</span>
                      </label>
                      <input
                        ref={emailInputRef}
                        id="app-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        value={formData.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        onBlur={() => handleFieldBlur('email')}
                        aria-invalid={Boolean(touched.email && errors.email)}
                        aria-describedby={errors.email ? 'app-email-err' : undefined}
                        placeholder="name@domain.com"
                        className="w-full px-3.5 py-3 rounded-md border border-[#B8AE99] bg-white text-[#231F1C] text-base min-h-[48px] focus-visible:outline-2 focus-visible:outline-[#1D3B2A] focus-visible:outline-offset-1"
                      />
                      {touched.email && errors.email && (
                        <p id="app-email-err" role="alert" className="text-xs text-[#8C2D27] font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="app-phone" className="block text-sm font-bold text-[#231F1C]">
                        M-Pesa Mobile Number <span aria-hidden="true" className="text-[#8C2D27]">*</span>
                      </label>
                      <input
                        ref={phoneInputRef}
                        id="app-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        required
                        autoComplete="tel"
                        enterKeyHint="next"
                        value={formData.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        onBlur={() => handleFieldBlur('phone')}
                        aria-invalid={Boolean(touched.phone && errors.phone)}
                        aria-describedby={errors.phone ? 'app-phone-err' : undefined}
                        placeholder="07XX XXX XXX"
                        className="w-full px-3.5 py-3 rounded-md border border-[#B8AE99] bg-white text-[#231F1C] text-base min-h-[48px] focus-visible:outline-2 focus-visible:outline-[#1D3B2A] focus-visible:outline-offset-1"
                      />
                      {touched.phone && errors.phone && (
                        <p id="app-phone-err" role="alert" className="text-xs text-[#8C2D27] font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="app-recruiter" className="block text-sm font-bold text-[#231F1C]">
                        Referred By (Optional)
                      </label>
                      <input
                        id="app-recruiter"
                        name="recruiter"
                        type="text"
                        enterKeyHint="next"
                        value={formData.recruiter}
                        onChange={(e) => handleFieldChange('recruiter', e.target.value)}
                        placeholder="Member Name or ID (if referred)"
                        className="w-full px-3.5 py-3 rounded-md border border-[#B8AE99] bg-white text-[#231F1C] text-base min-h-[48px] focus-visible:outline-2 focus-visible:outline-[#1D3B2A] focus-visible:outline-offset-1"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="app-monthly" className="block text-sm font-bold text-[#231F1C]">
                        Planned Monthly Deposit (KES)
                      </label>
                      <input
                        id="app-monthly"
                        name="plannedMonthly"
                        type="text"
                        inputMode="numeric"
                        enterKeyHint="done"
                        value={formData.plannedMonthly}
                        onChange={(e) => handleFieldChange('plannedMonthly', e.target.value.replace(/[^\d]/g, ''))}
                        className="w-full px-3.5 py-3 rounded-md border border-[#B8AE99] bg-white text-[#231F1C] font-mono-num text-base min-h-[48px] focus-visible:outline-2 focus-visible:outline-[#1D3B2A] focus-visible:outline-offset-1"
                      />
                    </div>
                  </div>

                  {/* Preferred Deposit Channel */}
                  <fieldset className="space-y-2">
                    <legend className="text-sm font-bold text-[#231F1C]">
                      Preferred Deposit Channel for KES 1,000 Registration Fee
                    </legend>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {['Etica Capital MMF', 'Equity Bank Chama Joint Account'].map((channel) => (
                        <label
                          key={channel}
                          className={`p-3 rounded-md border cursor-pointer flex items-center gap-2.5 text-sm ${
                            formData.preferredChannel === channel
                              ? 'bg-[#EBF0EC] border-[#1D3B2A] font-bold text-[#1D3B2A]'
                              : 'bg-white border-[#D6CEBE] text-[#433D36]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="preferredChannel"
                            value={channel}
                            checked={formData.preferredChannel === channel}
                            onChange={(e) => handleFieldChange('preferredChannel', e.target.value)}
                            className="accent-[#1D3B2A]"
                          />
                          <span>{channel}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-start gap-3">
                      <input
                        ref={termsInputRef}
                        id="app-terms"
                        name="termsAgreed"
                        type="checkbox"
                        checked={formData.termsAgreed}
                        onChange={(e) => handleFieldChange('termsAgreed', e.target.checked)}
                        onBlur={() => handleFieldBlur('termsAgreed')}
                        aria-invalid={Boolean(touched.termsAgreed && errors.termsAgreed)}
                        aria-describedby={errors.termsAgreed ? 'app-terms-err' : undefined}
                        className="mt-1 w-5 h-5 accent-[#1D3B2A] shrink-0 cursor-pointer"
                      />
                      <label htmlFor="app-terms" className="text-xs sm:text-sm text-[#433D36] leading-relaxed cursor-pointer">
                        I understand MGR Investment Club is a private investment group (not a SACCO), admission requires a verified <strong>KES 1,000</strong> non-refundable registration fee (POL-001), and I consent to data processing under the <strong>Kenya Data Protection Act 2019</strong>.
                      </label>
                    </div>
                    {touched.termsAgreed && errors.termsAgreed && (
                      <p id="app-terms-err" role="alert" className="text-xs text-[#8C2D27] font-semibold flex items-center gap-1 pl-8">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.termsAgreed}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 rounded-md bg-[#1D3B2A] hover:bg-[#142A1E] text-white font-bold text-sm sm:text-base transition cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
                  >
                    <Sparkles className="w-4 h-4 text-[#F3DEC0]" />
                    <span>Submit Membership Application</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* =================================================================
            9. FREQUENTLY ASKED QUESTIONS (NATIVE <details> ACCORDION)
            ================================================================= */}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="bg-[#FCFBF8] border-t border-[var(--border-hairline)] py-14 sm:py-18 scroll-mt-20"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <p className="text-xs font-bold uppercase tracking-widest text-[#9A5B25]">
                Grounded in MGR Policies
              </p>
              <h2 id="faq-heading" className="font-editorial text-2xl sm:text-4xl font-bold text-[#1D3B2A] mt-2">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="mgr-faq-accordion space-y-3">
              {faqItems.map((item) => (
                <details
                  key={item.q}
                  className="bank-card overflow-hidden bg-white"
                >
                  <summary className="px-5 py-4 text-sm sm:text-base font-bold text-[#1D3B2A] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#1D3B2A] focus-visible:outline-offset-[-2px]">
                    <span>{item.q}</span>
                  </summary>
                  <div className="px-5 pb-5 pt-1 text-sm text-[#524B42] leading-relaxed border-t border-[#F4EFE4]">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="bg-[#142A1E] text-white/80 border-t border-[#234834]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid md:grid-cols-12 gap-8 pb-8 border-b border-white/10">
            <div className="md:col-span-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full ring-1 ring-[#C5A059]/60 overflow-hidden bg-[#1D3B2A] shrink-0">
                  <img src="./mgr-crest.svg" alt="MGR Investment Club Official Crest" className="w-full h-full object-cover" />
                </div>
                <span className="font-editorial text-lg font-bold text-white">MGR INVESTMENT CLUB</span>
              </div>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-lg">
                Private Kenyan Investment Club operating with audited double-entry books and CMA-regulated institutional fund custody. MGR is not a deposit-taking SACCO or public collective investment scheme.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm">
              <div className="text-xs font-bold uppercase tracking-wider text-[#F3DEC0]">Explore</div>
              <ul className="space-y-1.5 text-white/75">
                <li><a href="#strategy" className="hover:text-white">Diversification Strategy</a></li>
                <li><a href="#calculator" className="hover:text-white">Benchmark Simulator</a></li>
                <li><a href="#governance" className="hover:text-white">Active Policies</a></li>
                <li><a href="#membership" className="hover:text-white">Admission Protocol</a></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm">
              <div className="text-xs font-bold uppercase tracking-wider text-[#F3DEC0]">Member Access</div>
              <div className="flex flex-col items-start gap-2 pt-1">
                <button
                  type="button"
                  onClick={onOpenPortalLogin}
                  className="text-white hover:text-[#F3DEC0] font-semibold cursor-pointer"
                >
                  Member Portal Login →
                </button>
                <button
                  type="button"
                  onClick={onOpenPortalSignup}
                  className="text-white/80 hover:text-white cursor-pointer"
                >
                  Register New Member →
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
            <span>© {new Date().getFullYear()} MGR Investment Group • Republic of Kenya</span>
            <span>Kenya Data Protection Act 2019 Compliant • Audited Double-Entry Ledger</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
