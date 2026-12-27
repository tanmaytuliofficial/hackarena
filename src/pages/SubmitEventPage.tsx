import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, Copy, ExternalLink, Send } from 'lucide-react';
import { HackRadarLogo } from '@/components/HackRadarLogo';
import { useTheme } from '@/contexts/ThemeContext';
import { loadCustomEvents, sanitizeHttpUrl, saveCustomEvents } from '@/lib/radarClient';
import type { EventCategory, EventMode, RadarEvent } from '@/types/radar';

type ListingPlanId = 'free' | 'featured' | 'spotlight';

const ADS_PORTAL_URL =
  (import.meta.env.VITE_ADS_PORTAL_URL as string | undefined) ||
  'https://ads.hacklab.scalyth.tech';

const LISTING_PLANS: Array<{
  id: ListingPlanId;
  name: string;
  price: string;
  cadence: string;
  badge?: string;
  description: string;
  perks: string[];
}> = [
  {
    id: 'free',
    name: 'Standard Listing',
    price: '₹0',
    cadence: 'Free',
    description: 'For student clubs & community events.',
    perks: [
      'Appears in normal category feed',
      'Standard review queue (24–48h)',
      'Tag @teamhacklab on Instagram',
    ],
  },
  {
    id: 'featured',
    name: 'Featured Listing',
    price: '₹999',
    cadence: '/ week',
    badge: 'Popular',
    description: 'Drive faster registrations from active builders.',
    perks: [
      'Pinned near top of category feed',
      'Featured badge + priority in ⌘K search',
      'Instant approval via HackLab Ads',
    ],
  },
  {
    id: 'spotlight',
    name: 'Spotlight Launch',
    price: '₹2,999',
    cadence: '/ week',
    description: 'Maximum reach across HackRadar & HackLab.',
    perks: [
      'Top Spotlight slot + Featured badge',
      '@teamhacklab Instagram & LinkedIn shoutout',
      'Full analytics on ads.hacklab.scalyth.tech',
    ],
  },
];

export const SubmitEventPage: React.FC = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [category, setCategory] = useState<EventCategory>('Hackathon');
  const [mode, setMode] = useState<EventMode>('In-Person');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [deadline, setDeadline] = useState('');
  const [prizePool, setPrizePool] = useState('');
  const [registrationFee, setRegistrationFee] = useState('Free');
  const [teamSize, setTeamSize] = useState('1-4');
  const [themesText, setThemesText] = useState('');
  const [url, setUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [contact, setContact] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<ListingPlanId>('free');
  const [submittedEvent, setSubmittedEvent] = useState<RadarEvent | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activePlan = LISTING_PLANS.find((p) => p.id === selectedPlan) ?? LISTING_PLANS[0];
  const isPaidPlan = selectedPlan !== 'free';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!title.trim() || !organizer.trim() || !url.trim()) {
      setFormError('Please fill in the event title, organizer, and apply link.');
      return;
    }

    const safeUrl = sanitizeHttpUrl(url, '');
    if (!safeUrl) {
      setFormError('Please enter a valid apply link starting with https:// or http://');
      return;
    }
    const safeThumb = thumbnailUrl.trim() ? sanitizeHttpUrl(thumbnailUrl, '') || null : null;
    const safeBanner = bannerUrl.trim() ? sanitizeHttpUrl(bannerUrl, '') || null : null;

    const cleanPrize = prizePool.trim();
    const numericMatch = cleanPrize
      .replace(/,/g, '')
      .match(/(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|l|k)?\b/i);
    let prizeAmount = numericMatch ? Number.parseFloat(numericMatch[1]) : null;
    if (prizeAmount !== null && numericMatch?.[2]) {
      const unit = numericMatch[2].toLowerCase();
      if (unit.startsWith('cr')) prizeAmount *= 10000000;
      else if (unit.startsWith('l')) prizeAmount *= 100000;
      else if (unit === 'k') prizeAmount *= 1000;
    }
    const isUsd = cleanPrize.includes('$') || /\bUSD\b/i.test(cleanPrize);
    const prizeCurrency = prizeAmount ? (isUsd ? 'USD' : 'INR') : null;
    const prizePoolInr = prizeAmount ? Math.round(prizeAmount * (isUsd ? 85 : 1)) : null;

    const parsedDeadlineMs = deadline ? Date.parse(deadline) : Number.NaN;
    const endDateIso = !Number.isNaN(parsedDeadlineMs)
      ? new Date(parsedDeadlineMs).toISOString()
      : null;

    const newEvent: RadarEvent = {
      id: `org-${Date.now()}`,
      title: title.trim(),
      organizer: organizer.trim(),
      platform: 'Community',
      category,
      themes: themesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4),
      mode,
      location:
        mode === 'Online'
          ? 'Online'
          : [city.trim(), country.trim()].filter(Boolean).join(', ') || 'Not listed',
      city: city.trim() || null,
      country: country.trim() || null,
      indiaFirst: country.trim().toLowerCase().includes('india'),
      status: 'Live',
      startDate: null,
      endDate: endDateIso,
      deadlineLabel: deadline || 'Not listed',
      prizePool: cleanPrize || null,
      prizeAmount,
      prizeCurrency,
      prizePoolInr,
      cashVerified: Boolean(prizeAmount && prizeAmount > 0),
      deadlineVerified: Boolean(endDateIso),
      registrationFee: registrationFee.trim() || 'Not listed',
      teamSize: teamSize.trim() || 'Not listed',
      participantsCount: null,
      url: safeUrl,
      thumbnailUrl: safeThumb,
      bannerUrl: safeBanner,
      description:
        description.trim() ||
        `Submitted by ${organizer.trim()}${contact.trim() ? ` (${contact.trim()})` : ''}.`,
      isCustom: true,
    };

    const existing = loadCustomEvents();
    saveCustomEvents([newEvent, ...existing]);
    setSubmittedEvent(newEvent);

    if (selectedPlan !== 'free') {
      // Save handoff context for advertiser booking
      try {
        sessionStorage.setItem(
          'hackradar_pending_ad_listing',
          JSON.stringify({ plan: selectedPlan, event: newEvent, contact: contact.trim() })
        );
      } catch {
        // ignore storage errors
      }
    }
  };

  const handleCopyJson = async () => {
    if (!submittedEvent) return;
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(
          { ...submittedEvent, plan: selectedPlan, contact: contact.trim() },
          null,
          2
        )
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#000000] text-slate-900 dark:text-neutral-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0A0A0A]/90 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/dashboard">
            <HackRadarLogo size="sm" tone={theme} />
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:border-blue-500 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Radar</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {submittedEvent ? (
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] p-8 space-y-5 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <div className="space-y-1.5">
              <h1 className="font-bricolage text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {isPaidPlan ? 'Complete your boost booking!' : 'Listing added to HackRadar!'}
              </h1>
              <p className="text-sm text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
                <strong className="text-slate-900 dark:text-white">{submittedEvent.title}</strong>{' '}
                {isPaidPlan
                  ? `is saved for ${activePlan.name} (${activePlan.price}${activePlan.cadence}). Finish payment & campaign setup on HackLab Ads.`
                  : 'is now saved in your dashboard. Copy the event details below to share with our team for public listing.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {isPaidPlan && (
                <>
                  <a
                    href={`${ADS_PORTAL_URL}?plan=${selectedPlan}&event=${encodeURIComponent(submittedEvent.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 text-xs font-semibold transition-colors"
                  >
                    <span>Continue on HackLab Ads</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <Link
                    to={`/ad-request?plan=${selectedPlan}&event=${encodeURIComponent(submittedEvent.title)}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-white"
                  >
                    <span>Open Ad Request Form</span>
                  </Link>
                </>
              )}
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-white cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'Details copied!' : 'Copy event details'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard/hackathons')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black px-5 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <span>Open Dashboard</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="inline-block rounded-full border border-blue-500/25 bg-blue-500/10 px-3 py-1 text-[11px] font-mono-tech font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                Organizer Portal
              </span>
              <h1 className="font-bricolage text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                List your hackathon on HackRadar.
              </h1>
              <p className="text-sm text-slate-500 dark:text-neutral-400">
                For Indian college clubs, student communities, and HackLab partners. Verified listings appear alongside Unstop, Devfolio, and Devpost.
              </p>
            </div>

            {/* 3-Tier Listing Plan Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {LISTING_PLANS.map((plan) => {
                const active = selectedPlan === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`relative text-left rounded-2xl border p-5 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-500/10 ring-1 ring-blue-500/40'
                        : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] hover:border-slate-300 dark:hover:border-white/25'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bricolage text-sm font-bold text-slate-900 dark:text-white">
                          {plan.name}
                        </span>
                        {plan.badge && (
                          <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                            {plan.badge}
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-1">
                        <span className="font-bricolage text-2xl font-extrabold text-slate-900 dark:text-white">
                          {plan.price}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-neutral-400">
                          {plan.cadence}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-snug">
                        {plan.description}
                      </p>
                    </div>

                    <ul className="space-y-1.5 text-[11px] text-slate-700 dark:text-neutral-300">
                      {plan.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] p-6 sm:p-8 space-y-5 shadow-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Event Name *</span>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. HackLab BuildSprint 2027"
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Organizer / College *</span>
                  <input
                    required
                    value={organizer}
                    onChange={(e) => setOrganizer(e.target.value)}
                    placeholder="e.g. IIT Delhi / GDG On Campus"
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Category</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EventCategory)}
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Hackathon">Hackathon</option>
                    <option value="Competition">Competition</option>
                    <option value="Tech Event">Tech Event</option>
                  </select>
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Mode</span>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as EventMode)}
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="In-Person">In-Person</option>
                    <option value="Online">Online</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span>City</span>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru / Delhi NCR / Pune"
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Country</span>
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="India"
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Registration Deadline</span>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Prize Pool</span>
                  <input
                    value={prizePool}
                    onChange={(e) => setPrizePool(e.target.value)}
                    placeholder="e.g. ₹2,00,000 or $5,000"
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Entry Fee</span>
                  <input
                    value={registrationFee}
                    onChange={(e) => setRegistrationFee(e.target.value)}
                    placeholder="Free or ₹250"
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Team Size</span>
                  <input
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    placeholder="e.g. 2-4"
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>
              </div>

              <label className="block space-y-1.5 text-xs font-semibold">
                <span>Official Apply Link *</span>
                <input
                  required
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://unstop.com/... or your website"
                  className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Logo Link (optional)</span>
                  <input
                    type="url"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="https://.../logo.png"
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Banner Link (optional)</span>
                  <input
                    type="url"
                    value={bannerUrl}
                    onChange={(e) => setBannerUrl(e.target.value)}
                    placeholder="https://.../banner.jpg"
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Themes (comma-separated)</span>
                  <input
                    value={themesText}
                    onChange={(e) => setThemesText(e.target.value)}
                    placeholder="AI & ML, Web3, Open Innovation"
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold">
                  <span>Organizer Email / Instagram</span>
                  <input
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="club@college.edu or @handle"
                    className="w-full h-11 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>
              </div>

              <label className="block space-y-1.5 text-xs font-semibold">
                <span>Short Description</span>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tracks, perks, mentorship, travel reimbursements..."
                  className="w-full rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0A0A0A] px-3.5 py-2.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </label>

              {formError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isPaidPlan
                    ? `Proceed with ${activePlan.name} (${activePlan.price}${activePlan.cadence})`
                    : 'Submit Free Standard Listing'}
                </span>
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
