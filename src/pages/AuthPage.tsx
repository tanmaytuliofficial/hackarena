import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { HackRadarLogo } from '@/components/HackRadarLogo';
import { HackLabMark } from '@/components/HackLabMark';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const { signInWithHackLab } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!isSupabaseConfigured) {
      setError(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
      );
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { name: name.trim() },
          },
        });
        if (signUpErr) throw signUpErr;
        if (data.session) {
          navigate('/dashboard');
        } else {
          setMessage(
            'We sent a verification link to your inbox. Confirm it, then sign in.'
          );
          setMode('login');
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        const redirectTo = searchParams.get('redirect') || '/dashboard';
        navigate(redirectTo);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090708] text-[#F5F7F8] grid grid-cols-1 lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-10 border-r border-white/[0.06] overflow-hidden bg-gradient-to-br from-[#1B0708] via-[#0D0708] to-[#090708]">
        <div
          className="pointer-events-none absolute -top-32 -left-32 w-[560px] h-[560px] rounded-full opacity-25 blur-[140px]"
          style={{
            background:
              'radial-gradient(circle, rgba(245,158,11,0.45) 0%, rgba(220,38,38,0.15) 55%, transparent 75%)',
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <HackRadarLogo size="md" />

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] text-xs font-medium text-zinc-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Radar
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-5xl font-extrabold tracking-tight leading-[1.08]">
            Find Your Next Big
            <br />
            <span className="text-[#D9A85B] italic">opportunity with Hackradar.</span>
          </h1>
          <p className="mt-4 text-base text-zinc-400">
            Hourly hackathon, competition &amp; tech event radar for HackLab squads.
          </p>
        </div>

        <div className="relative z-10 text-xs text-zinc-500">
          © {new Date().getFullYear()} HackRadar by HackLab
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center justify-between mb-8">
            <HackRadarLogo size="sm" />
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
          </div>

          <h2 className="text-2xl font-bold tracking-tight">
            {mode === 'login' ? 'Log into HackRadar' : 'Create your account'}
          </h2>
          <p className="text-xs text-zinc-400 mt-1 mb-6">
            {mode === 'login'
              ? 'Enter your credentials or use HackLab SSO to sync your tracker.'
              : 'Join HackLab to save and track hackathons across devices.'}
          </p>

          {!isSupabaseConfigured && (
            <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-300 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Add <code className="font-mono-tech">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono-tech">VITE_SUPABASE_ANON_KEY</code> to{' '}
                <code className="font-mono-tech">.env</code> to enable auth.
              </span>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-5 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.07] p-3.5 flex items-start gap-3">
              <div className="h-8 w-8 rounded-xl bg-emerald-400/15 flex items-center justify-center text-emerald-400 shrink-0">
                <MailCheck className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-white">Check your inbox</div>
                <div className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                  {message}
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 rounded-xl bg-[#140F10] border border-white/[0.08] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                required
              />
            )}

            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 rounded-xl bg-[#140F10] border border-white/[0.08] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
              required
            />

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                className="w-full h-11 rounded-xl bg-[#140F10] border border-white/[0.08] px-3.5 pr-10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-3.5 text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1A0808] text-sm font-bold shadow-[0_0_24px_rgba(251,191,36,0.22)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{mode === 'login' ? 'Log In' : 'Create Account'}</span>
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/[0.08]" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase">
              <span className="bg-[#090708] px-2.5 text-zinc-400">or</span>
            </div>
          </div>

          <button
            type="button"
            onClick={signInWithHackLab}
            className="w-full h-11 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-sm font-semibold text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <HackLabMark className="w-4 h-4 shrink-0" />
            <span>Continue with HackLab</span>
          </button>

          <div className="mt-6 text-center text-xs text-zinc-400">
            {mode === 'login' ? (
              <>
                New to HackRadar?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className="text-amber-400 hover:underline font-medium cursor-pointer"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className="text-amber-400 hover:underline font-medium cursor-pointer"
                >
                  Log in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
