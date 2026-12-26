import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const SSO_STATE_KEY = 'hackradar_sso_state';

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const accessToken = hashParams.get('access_token') || searchParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token') || searchParams.get('refresh_token');
    const returnedState = hashParams.get('state') || searchParams.get('state');
    const errorDesc = hashParams.get('error') || searchParams.get('error');

    // Immediately scrub sensitive tokens from URL bar & browser history
    if (window.location.hash || window.location.search) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    if (errorDesc) {
      setError(errorDesc);
      return;
    }

    // Verify CSRF state nonce if returned by HackLab SSO
    try {
      const expectedState = sessionStorage.getItem(SSO_STATE_KEY);
      sessionStorage.removeItem(SSO_STATE_KEY);
      if (returnedState && expectedState && returnedState !== expectedState) {
        setError('Invalid sign-in state. Please try signing in again.');
        return;
      }
    } catch {
      // ignore storage errors
    }

    if (accessToken && refreshToken) {
      supabase.auth
        .setSession({ access_token: accessToken, refresh_token: refreshToken })
        .then(({ error: sessionErr }) => {
          if (sessionErr) {
            setError(sessionErr.message);
          } else {
            navigate('/dashboard', { replace: true });
          }
        });
      return;
    }

    setError('Could not complete HackLab sign-in. Please try again.');
  }, [searchParams, navigate]);

  if (error) {
    return (
      <div className="min-h-screen bg-[#000000] text-white flex flex-col items-center justify-center p-4 text-center gap-4">
        <p className="text-sm text-rose-400">{error}</p>
        <button
          type="button"
          onClick={() => navigate('/auth')}
          className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold cursor-pointer"
        >
          Back to Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000] text-neutral-400 flex items-center justify-center gap-2 text-sm">
      <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
      <span>Completing HackLab Sign-In...</span>
    </div>
  );
}
