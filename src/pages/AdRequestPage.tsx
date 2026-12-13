import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Megaphone,
  Send,
  Sparkles,
} from 'lucide-react';
import { HackRadarLogo } from '@/components/HackRadarLogo';
import { Footer } from '@/components/Footer';

type AdPlacement = 'Hero / Grid Banner' | 'In-Feed Native Card' | 'Pinned Hackathon';

interface AdRequestSubmission {
  id: string;
  name: string;
  email: string;
  organization: string;
  placement: AdPlacement;
  duration: string;
  targetUrl: string;
  message: string;
  createdAt: string;
}

const AD_REQUESTS_KEY = 'hackradar_ad_requests_v1';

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

export const AdRequestPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [placement, setPlacement] = useState<AdPlacement>('Hero / Grid Banner');
  const [duration, setDuration] = useState('2 Weeks');
  const [targetUrl, setTargetUrl] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState<AdRequestSubmission | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !organization.trim()) return;

    const entry: AdRequestSubmission = {
      id: `adreq-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      organization: organization.trim(),
      placement,
      duration,
      targetUrl: targetUrl.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      const existingRaw = localStorage.getItem(AD_REQUESTS_KEY);
      const existing = existingRaw ? (JSON.parse(existingRaw) as AdRequestSubmission[]) : [];
      localStorage.setItem(AD_REQUESTS_KEY, JSON.stringify([entry, ...existing]));
    } catch {
      // Ignore storage errors
    }

    setSubmitted(entry);
  };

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
            <Link
              to="/dashboard"
              className="px-3.5 py-1.5 rounded-xl bg-[#D9A85B] hover:bg-[#F7DC9C] text-[#140E09] text-xs font-bold transition-colors"
            >
              Open Radar
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 space-y-12">
        {/* Intro */}
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D9A85B]/15 border border-[#D9A85B]/35 text-[#F7DC9C] text-[11px] font-mono-tech uppercase tracking-wider">
            <Megaphone className="w-3.5 h-3.5" />
            <span>SPONSOR &amp; ADVERTISE</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Reach Indian &amp; global builders on{' '}
            <span className="text-[#D9A85B]">Hackradar.</span>
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Promote your hackathon, hiring challenge, DevTool, or cloud credits directly to developers browsing Hackradar every hour.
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

        {/* Form */}
        <section className="rounded-3xl border border-white/10 bg-[#110C0D]/90 p-6 sm:p-8 max-w-3xl">
          {submitted ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-white">Ad Request Received!</h2>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
                Thanks <span className="text-white font-semibold">{submitted.name}</span>! Your request for{' '}
                <span className="text-[#D9A85B] font-semibold">{submitted.placement}</span> ({submitted.duration}) has been logged. Our HackLab partnerships team will reach out at{' '}
                <span className="text-white">{submitted.email}</span>.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                >
                  Submit Another
                </button>
                <Link
                  to="/"
                  className="px-4 py-2 rounded-xl bg-[#D9A85B] text-[#140E09] text-xs font-bold"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-[#D9A85B]" />
                <h2 className="text-lg font-bold text-white">Submit Ad / Sponsorship Request</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-300 mb-1">
                    Your Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tanmay Tuli"
                    className="w-full h-11 rounded-xl bg-black/40 border border-white/10 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D9A85B]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-zinc-300 mb-1">
                    Work Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="team@company.com"
                    className="w-full h-11 rounded-xl bg-black/40 border border-white/10 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D9A85B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-300 mb-1">
                    Company / College / Hackathon *
                  </label>
                  <input
                    required
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="e.g. HackLab / DevTool Inc."
                    className="w-full h-11 rounded-xl bg-black/40 border border-white/10 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D9A85B]"
                  />
                </div>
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <div>
                  <label className="block text-[11px] font-medium text-zinc-300 mb-1">
                    Destination URL
                  </label>
                  <input
                    type="url"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://your-hackathon-or-product.com"
                    className="w-full h-11 rounded-xl bg-black/40 border border-white/10 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D9A85B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-300 mb-1">
                  Campaign Copy / Notes
                </label>
                <textarea
                  rows={3}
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
      </main>

      <Footer />
    </div>
  );
};
