import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Lock,
  LogOut,
  Megaphone,
  Send,
  Sparkles,
} from 'lucide-react';
import { HackRadarLogo } from '@/components/HackRadarLogo';
import { Footer } from '@/components/Footer';

type AdPlacement = 'Hero / Grid Banner' | 'In-Feed Native Card' | 'Pinned Hackathon';

interface AdvertiserAccount {
  id: string;
  name: string;
  email: string;
  organization: string;
}

interface AdRequestSubmission {
  id: string;
  advertiserEmail: string;
  name: string;
  email: string;
  organization: string;
  placement: AdPlacement;
  duration: string;
  targetUrl: string;
  message: string;
  status: 'Pending Review' | 'Active';
  createdAt: string;
}

const AD_REQUESTS_KEY = 'hackradar_ad_requests_v1';
const ADVERTISER_SESSION_KEY = 'hackradar_advertiser_session_v1';
const ADS_PORTAL_URL = import.meta.env.VITE_ADS_PORTAL_URL as string | undefined;

const PACKAGES: Array<{
  name: AdPlacement;
  price: string;
  desc: string;
  highlight?: boolean;
}> = [
  {
    name: 'In-Feed Native Card',
    price: '₹1,499 / week',
    desc: 'Blends directly inside the hackathon discovery grid every 6 cards.',
  },
  {
    name: 'Hero / Grid Banner',
    price: '₹2,999 / week',
    desc: 'Full-width partner banner on both the Landing Page and Dashboard.',
    highlight: true,
  },
  {
    name: 'Pinned Hackathon',
    price: '₹999 / week',
    desc: 'Highlight your college fest or national hackathon at the top of India First.',
  },
];

function loadAdvertiserSession(): AdvertiserAccount | null {
  try {
    const raw = localStorage.getItem(ADVERTISER_SESSION_KEY);
    return raw ? (JSON.parse(raw) as AdvertiserAccount) : null;
  } catch {
    return null;
  }
}

function loadAdRequests(): AdRequestSubmission[] {
  try {
    const raw = localStorage.getItem(AD_REQUESTS_KEY);
    return raw ? (JSON.parse(raw) as AdRequestSubmission[]) : [];
  } catch {
    return [];
  }
}

export const AdRequestPage: React.FC = () => {
  const [advertiser, setAdvertiser] = useState<AdvertiserAccount | null>(() =>
    loadAdvertiserSession()
  );
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [authName, setAuthName] = useState('');
  const [authOrg, setAuthOrg] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');

  const [placement, setPlacement] = useState<AdPlacement>('Hero / Grid Banner');
  const [duration, setDuration] = useState('2 Weeks');
  const [targetUrl, setTargetUrl] = useState('');
  const [message, setMessage] = useState('');
  const [requests, setRequests] = useState<AdRequestSubmission[]>(() => loadAdRequests());
  const [submitted, setSubmitted] = useState<AdRequestSubmission | null>(null);

  const handleAdvertiserAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword.trim()) return;
    const account: AdvertiserAccount = {
      id: `adv-${Date.now()}`,
      name: authName.trim() || authEmail.split('@')[0],
      email: authEmail.trim().toLowerCase(),
      organization: authOrg.trim() || 'Partner Organization',
    };
    localStorage.setItem(ADVERTISER_SESSION_KEY, JSON.stringify(account));
    setAdvertiser(account);
  };

  const handleAdvertiserSignOut = () => {
    localStorage.removeItem(ADVERTISER_SESSION_KEY);
    setAdvertiser(null);
  };

  const handleSubmitCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!advertiser) return;

    const entry: AdRequestSubmission = {
      id: `adreq-${Date.now()}`,
      advertiserEmail: advertiser.email,
      name: advertiser.name,
      email: advertiser.email,
      organization: advertiser.organization,
      placement,
      duration,
      targetUrl: targetUrl.trim(),
      message: message.trim(),
      status: 'Pending Review',
      createdAt: new Date().toISOString(),
    };

    const next = [entry, ...requests];
    localStorage.setItem(AD_REQUESTS_KEY, JSON.stringify(next));
    setRequests(next);
    setSubmitted(entry);
    setTargetUrl('');
    setMessage('');
  };

  const myCampaigns = advertiser
    ? requests.filter((r) => r.advertiserEmail === advertiser.email)
    : [];

  return (
    <div className="min-h-screen bg-[#090708] text-[#F5F7F8] flex flex-col">
      {/* Header */}
      <header className="border-b border-white/[0.08] bg-[#090708]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <HackRadarLogo size="sm" />
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs text-zinc-300 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            {ADS_PORTAL_URL && (
              <a
                href={ADS_PORTAL_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#D9A85B] hover:bg-[#F7DC9C] text-[#140E09] text-xs font-bold transition-colors"
              >
                <span>Ads Portal</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 space-y-12">
        {/* Intro */}
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D9A85B]/15 border border-[#D9A85B]/35 text-[#F7DC9C] text-[11px] font-mono-tech uppercase tracking-wider">
            <Megaphone className="w-3.5 h-3.5" />
            <span>HACKRADAR ADS • SEPARATE ADVERTISER ACCOUNT</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Reach Indian &amp; global builders on{' '}
            <span className="text-[#D9A85B]">Hackradar.</span>
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Advertisers have a dedicated account separate from HackLab member SSO. Create your advertiser account to submit campaigns, choose placements, and track approvals.
          </p>
        </div>

        {/* Packages */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PACKAGES.map((pkg) => (
            <button
              key={pkg.name}
              type="button"
              onClick={() => setPlacement(pkg.name)}
              className={`text-left rounded-2xl border p-5 transition-all cursor-pointer ${
                placement === pkg.name
                  ? 'border-[#D9A85B] bg-[#17110C] shadow-[0_0_28px_rgba(217,168,91,0.16)]'
                  : 'border-white/10 bg-[#110C0D]/80 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{pkg.name}</span>
                {pkg.highlight && (
                  <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-[#D9A85B]/20 text-[#F7DC9C]">
                    POPULAR
                  </span>
                )}
              </div>
              <div className="text-2xl font-extrabold font-mono-tech text-[#D9A85B] mt-2">
                {pkg.price}
              </div>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{pkg.desc}</p>
            </button>
          ))}
        </div>

        {/* Separate Advertiser Account Gate OR Campaign Form */}
        {!advertiser ? (
          <section className="rounded-3xl border border-white/10 bg-[#110C0D]/90 p-6 sm:p-8 max-w-xl space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#D9A85B]/15 border border-[#D9A85B]/30 flex items-center justify-center text-[#D9A85B]">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    {authMode === 'signup'
                      ? 'Create Advertiser Account'
                      : 'Advertiser Sign In'}
                  </h2>
                  <p className="text-[11px] text-zinc-400">
                    Separate from HackLab member accounts
                  </p>
                </div>
              </div>

              <div className="flex bg-white/[0.04] p-1 rounded-xl border border-white/10 text-xs">
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                    authMode === 'signup'
                      ? 'bg-[#D9A85B] text-[#140E09]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Sign Up
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-[#D9A85B] text-[#140E09]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Log In
                </button>
              </div>
            </div>

            <form onSubmit={handleAdvertiserAuth} className="space-y-3.5">
              {authMode === 'signup' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Full Name *"
                    className="h-11 rounded-xl bg-black/40 border border-white/10 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D9A85B]"
                  />
                  <input
                    required
                    value={authOrg}
                    onChange={(e) => setAuthOrg(e.target.value)}
                    placeholder="Company / Fest Name *"
                    className="h-11 rounded-xl bg-black/40 border border-white/10 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D9A85B]"
                  />
                </div>
              )}

              <input
                required
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Advertiser Work Email *"
                className="w-full h-11 rounded-xl bg-black/40 border border-white/10 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D9A85B]"
              />

              <input
                required
                type="password"
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Password (min 6 chars) *"
                className="w-full h-11 rounded-xl bg-black/40 border border-white/10 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D9A85B]"
              />

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#D9A85B] hover:bg-[#F7DC9C] text-[#140E09] text-sm font-bold transition-all cursor-pointer"
              >
                {authMode === 'signup'
                  ? 'Create Advertiser Account & Continue'
                  : 'Sign In to Advertiser Portal'}
              </button>
            </form>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Campaign Submission Form */}
            <section className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#110C0D]/90 p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-[#D9A85B]" />
                  <div className="text-xs">
                    <span className="font-bold text-white">{advertiser.organization}</span>
                    <span className="text-zinc-400 ml-2">({advertiser.email})</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAdvertiserSignOut}
                  className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>

              {submitted ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Campaign Request Submitted!</h2>
                  <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
                    Your <span className="text-[#D9A85B] font-semibold">{submitted.placement}</span> ({submitted.duration}) campaign is now{' '}
                    <span className="text-white font-semibold">{submitted.status}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="px-4 py-2 rounded-xl bg-[#D9A85B] text-[#140E09] text-xs font-bold cursor-pointer"
                  >
                    Submit Another Campaign
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitCampaign} className="space-y-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-4 h-4 text-[#D9A85B]" />
                    <h2 className="text-lg font-bold text-white">New Ad Campaign</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-medium text-zinc-300 mb-1">
                        Ad Placement
                      </label>
                      <select
                        value={placement}
                        onChange={(e) => setPlacement(e.target.value as AdPlacement)}
                        className="w-full h-11 rounded-xl bg-[#1A1310] border border-white/10 px-3.5 text-sm text-white focus:outline-none focus:border-[#D9A85B]"
                      >
                        <option value="Hero / Grid Banner">Hero / Grid Banner</option>
                        <option value="In-Feed Native Card">In-Feed Native Card</option>
                        <option value="Pinned Hackathon">Pinned Hackathon</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-zinc-300 mb-1">
                        Campaign Duration
                      </label>
                      <select
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="w-full h-11 rounded-xl bg-[#1A1310] border border-white/10 px-3.5 text-sm text-white focus:outline-none focus:border-[#D9A85B]"
                      >
                        <option value="1 Week">1 Week</option>
                        <option value="2 Weeks">2 Weeks</option>
                        <option value="1 Month">1 Month</option>
                        <option value="Custom Campaign">Custom Campaign</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-zinc-300 mb-1">
                      Destination URL
                    </label>
                    <input
                      type="url"
                      required
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder="https://your-hackathon-or-product.com"
                      className="w-full h-11 rounded-xl bg-black/40 border border-white/10 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D9A85B]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-zinc-300 mb-1">
                      Campaign Headline &amp; Notes
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your headline, dates, prize pool, or target audience..."
                      className="w-full rounded-xl bg-black/40 border border-white/10 p-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D9A85B]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D9A85B] hover:bg-[#F7DC9C] text-[#140E09] text-sm font-bold transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Ad Request</span>
                  </button>
                </form>
              )}
            </section>

            {/* Advertiser's Submitted Campaigns */}
            <aside className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#110C0D]/70 p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono-tech">
                Your Campaigns ({myCampaigns.length})
              </h3>
              {myCampaigns.length === 0 ? (
                <p className="text-xs text-zinc-400 leading-relaxed">
                  No campaigns submitted yet. Fill out the form to launch your first Hackradar ad placement.
                </p>
              ) : (
                <div className="space-y-3">
                  {myCampaigns.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-white/10 bg-black/40 p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">{c.placement}</span>
                        <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">
                          {c.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 line-clamp-2">{c.message}</p>
                      <div className="text-[10px] font-mono-tech text-zinc-500">
                        {c.duration} • {c.createdAt.slice(0, 10)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
