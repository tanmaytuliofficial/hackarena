import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Lock,
  LogOut,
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
    <div className="min-h-screen bg-[#F8F9FA] text-[#111315] flex flex-col">
      {/* Header */}
      <header className="border-b border-[#E3E5E8] bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <HackRadarLogo size="sm" tone="light" />
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F8F9FA] hover:bg-[#F1F3F4] border border-[#E3E5E8] text-xs font-medium text-[#5F6368] hover:text-[#111315] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            {ADS_PORTAL_URL && (
              <a
                href={ADS_PORTAL_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-xs font-semibold transition-colors"
              >
                <span>Ads Portal</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 flex flex-col items-center justify-center">
        {!advertiser ? (
          <section className="rounded-[28px] border border-[#E3E5E8] bg-white p-7 sm:p-8 w-full max-w-lg shadow-[0_16px_44px_-20px_rgba(17,19,21,0.1)] space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#E8F0FE] flex items-center justify-center text-[#1967D2]">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-display font-bold text-[#111315]">
                    {authMode === 'signup'
                      ? 'Create Advertiser Account'
                      : 'Advertiser Sign In'}
                  </h2>
                  <p className="text-[11px] text-[#5F6368]">
                    Separate from HackLab member accounts
                  </p>
                </div>
              </div>

              <div className="flex bg-[#F1F3F4] p-1 rounded-full text-xs">
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`px-3 py-1 rounded-full font-semibold cursor-pointer transition-colors ${
                    authMode === 'signup'
                      ? 'bg-[#111315] text-white'
                      : 'text-[#5F6368] hover:text-[#111315]'
                  }`}
                >
                  Sign Up
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`px-3 py-1 rounded-full font-semibold cursor-pointer transition-colors ${
                    authMode === 'login'
                      ? 'bg-[#111315] text-white'
                      : 'text-[#5F6368] hover:text-[#111315]'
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
                    className="h-11 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] px-3.5 text-sm text-[#111315] placeholder:text-[#80868B] focus:outline-none focus:border-[#1A73E8] focus:bg-white"
                  />
                  <input
                    required
                    value={authOrg}
                    onChange={(e) => setAuthOrg(e.target.value)}
                    placeholder="Company / Fest Name *"
                    className="h-11 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] px-3.5 text-sm text-[#111315] placeholder:text-[#80868B] focus:outline-none focus:border-[#1A73E8] focus:bg-white"
                  />
                </div>
              )}

              <input
                required
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Advertiser Work Email *"
                className="w-full h-11 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] px-3.5 text-sm text-[#111315] placeholder:text-[#80868B] focus:outline-none focus:border-[#1A73E8] focus:bg-white"
              />

              <input
                required
                type="password"
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Password (min 6 chars) *"
                className="w-full h-11 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] px-3.5 text-sm text-[#111315] placeholder:text-[#80868B] focus:outline-none focus:border-[#1A73E8] focus:bg-white"
              />

              <button
                type="submit"
                className="w-full h-11 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-sm font-semibold transition-all cursor-pointer"
              >
                {authMode === 'signup'
                  ? 'Create Advertiser Account & Continue'
                  : 'Sign In to Advertiser Portal'}
              </button>
            </form>
          </section>
        ) : (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
            <section className="lg:col-span-7 rounded-[28px] border border-[#E3E5E8] bg-white p-6 sm:p-8 shadow-2xs">
              <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#F1F3F4]">
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-[#1A73E8]" />
                  <div className="text-xs">
                    <span className="font-bold text-[#111315]">{advertiser.organization}</span>
                    <span className="text-[#5F6368] ml-2">({advertiser.email})</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAdvertiserSignOut}
                  className="inline-flex items-center gap-1 text-xs text-[#5F6368] hover:text-[#111315] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>

              {submitted ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#E6F4EA] text-[#137333] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-display font-bold text-[#111315]">
                    Campaign Request Submitted
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5F6368] max-w-md mx-auto leading-relaxed">
                    Your <span className="text-[#111315] font-semibold">{submitted.placement}</span> ({submitted.duration}) campaign is now{' '}
                    <span className="text-[#137333] font-semibold">{submitted.status}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="px-5 py-2.5 rounded-full bg-[#111315] text-white text-xs font-semibold cursor-pointer"
                  >
                    Submit Another Campaign
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitCampaign} className="space-y-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-4 h-4 text-[#1A73E8]" />
                    <h2 className="text-lg font-display font-bold text-[#111315]">
                      New Ad Campaign
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-medium text-[#5F6368] mb-1">
                        Ad Placement
                      </label>
                      <select
                        value={placement}
                        onChange={(e) => setPlacement(e.target.value as AdPlacement)}
                        className="w-full h-11 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] px-3.5 text-sm text-[#111315] focus:outline-none focus:border-[#1A73E8]"
                      >
                        <option value="Hero / Grid Banner">Hero / Grid Banner</option>
                        <option value="In-Feed Native Card">In-Feed Native Card</option>
                        <option value="Pinned Hackathon">Pinned Hackathon</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#5F6368] mb-1">
                        Campaign Duration
                      </label>
                      <select
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="w-full h-11 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] px-3.5 text-sm text-[#111315] focus:outline-none focus:border-[#1A73E8]"
                      >
                        <option value="1 Week">1 Week</option>
                        <option value="2 Weeks">2 Weeks</option>
                        <option value="1 Month">1 Month</option>
                        <option value="Custom Campaign">Custom Campaign</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#5F6368] mb-1">
                      Destination Link
                    </label>
                    <input
                      type="url"
                      required
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder="https://your-hackathon-or-product.com"
                      className="w-full h-11 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] px-3.5 text-sm text-[#111315] placeholder:text-[#80868B] focus:outline-none focus:border-[#1A73E8] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#5F6368] mb-1">
                      Campaign Headline &amp; Notes
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your headline, dates, prize pool, or target audience..."
                      className="w-full rounded-xl bg-[#F8F9FA] border border-[#DADCE0] p-3.5 text-sm text-[#111315] placeholder:text-[#80868B] focus:outline-none focus:border-[#1A73E8] focus:bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-sm font-semibold transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Ad Request</span>
                  </button>
                </form>
              )}
            </section>

            <aside className="lg:col-span-5 rounded-[28px] border border-[#E3E5E8] bg-white p-6 space-y-4 h-fit">
              <h3 className="text-xs font-bold text-[#111315] uppercase tracking-wider font-mono-tech">
                Your Campaigns ({myCampaigns.length})
              </h3>
              {myCampaigns.length === 0 ? (
                <p className="text-xs text-[#5F6368] leading-relaxed">
                  No campaigns submitted yet. Fill out the form to launch your first Hackradar ad placement.
                </p>
              ) : (
                <div className="space-y-3">
                  {myCampaigns.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-[#E3E5E8] bg-[#F8F9FA] p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#111315]">{c.placement}</span>
                        <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-[#FEF7E0] text-[#B06000]">
                          {c.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5F6368] line-clamp-2">{c.message}</p>
                      <div className="text-[10px] font-mono-tech text-[#80868B]">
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
