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
            emailRedirectTo: `${window.location.origin}/dashboard`,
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
        const rawRedirect = searchParams.get('redirect') || '/dashboard';
        const redirectTo =
          rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
            ? rawRedirect
            : '/dashboard';
        navigate(redirectTo);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111315] grid grid-cols-1 lg:grid-cols-2">
      {/* Left Editorial Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 border-r border-[#E3E5E8] bg-white">
        <div className="flex items-center justify-between">
          <HackRadarLogo size="md" tone="light" />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#E3E5E8] bg-[#F8F9FA] text-xs font-medium text-[#5F6368] hover:text-[#111315] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>

        <div className="max-w-md space-y-4">
          <span className="inline-block text-[11px] font-mono-tech uppercase tracking-[0.16em] text-[#1A73E8]">
            HACKLAB ECOSYSTEM
          </span>
          <h1 className="font-display text-5xl font-extrabold tracking-[-0.03em] leading-[1.06] text-[#111315]">
            Find Your Next Big opportunity with{' '}
            <span className="text-[#1A73E8]">Hackradar.</span>
          </h1>
          <p className="text-base text-[#5F6368] leading-relaxed">
            Hourly hackathon, competition &amp; tech event radar for HackLab squads.
          </p>
        </div>

        <div className="text-xs text-[#80868B]">
          © {new Date().getFullYear()} Hackradar by HackLab
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-sm rounded-[28px] border border-[#E3E5E8] bg-white p-7 sm:p-8 shadow-[0_16px_44px_-20px_rgba(17,19,21,0.1)]">
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center justify-between mb-7">
            <HackRadarLogo size="sm" tone="light" />
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs text-[#5F6368] hover:text-[#111315]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
          </div>

          <h2 className="text-2xl font-display font-bold tracking-tight text-[#111315]">
            {mode === 'login' ? 'Log into Hackradar' : 'Create your account'}
          </h2>
          <p className="text-xs text-[#5F6368] mt-1 mb-6">
            {mode === 'login'
              ? 'Sign in with your email or continue with HackLab to sync your tracker.'
              : 'Join HackLab to save and track hackathons across devices.'}
          </p>

          {!isSupabaseConfigured && (
            <div className="mb-4 rounded-2xl border border-[#F9AB00]/40 bg-[#FEF7E0] p-3 text-xs text-[#B06000] flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Add <code className="font-mono-tech">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono-tech">VITE_SUPABASE_ANON_KEY</code> to{' '}
                <code className="font-mono-tech">.env</code> to enable auth.
              </span>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-2xl border border-[#F28B82] bg-[#FCE8E6] p-3 text-xs text-[#C5221F]">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-5 rounded-2xl border border-[#A8DAB5] bg-[#E6F4EA] p-3.5 flex items-start gap-3">
              <div className="h-8 w-8 rounded-xl bg-white flex items-center justify-center text-[#137333] shrink-0">
                <MailCheck className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#137333]">Check your inbox</div>
                <div className="text-[11px] text-[#137333]/85 mt-0.5 leading-relaxed">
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
                className="w-full h-11 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] px-3.5 text-sm text-[#111315] placeholder:text-[#80868B] focus:outline-none focus:border-[#1A73E8] focus:bg-white"
                required
              />
            )}

            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] px-3.5 text-sm text-[#111315] placeholder:text-[#80868B] focus:outline-none focus:border-[#1A73E8] focus:bg-white"
              required
            />

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                className="w-full h-11 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] px-3.5 pr-10 text-sm text-[#111315] placeholder:text-[#80868B] focus:outline-none focus:border-[#1A73E8] focus:bg-white"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-3.5 text-[#80868B] hover:text-[#111315] cursor-pointer"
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
              className="w-full h-11 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{mode === 'login' ? 'Log In' : 'Create Account'}</span>
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-[#E3E5E8]" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase">
              <span className="bg-white px-2.5 text-[#80868B]">or</span>
            </div>
          </div>

          <button
            type="button"
            onClick={signInWithHackLab}
            className="w-full h-11 rounded-full bg-[#F8F9FA] hover:bg-[#F1F3F4] border border-[#DADCE0] text-sm font-semibold text-[#111315] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <span className="w-5 h-5 rounded-md bg-[#111315] flex items-center justify-center p-0.5">
              <HackLabMark className="w-full h-full" />
            </span>
            <span>Continue with HackLab</span>
          </button>

          <div className="mt-6 text-center text-xs text-[#5F6368]">
            {mode === 'login' ? (
              <>
                New to Hackradar?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className="text-[#1A73E8] hover:underline font-semibold cursor-pointer"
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
                  className="text-[#1A73E8] hover:underline font-semibold cursor-pointer"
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
