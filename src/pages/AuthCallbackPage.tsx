import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const accessToken = hashParams.get('access_token') || searchParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token') || searchParams.get('refresh_token');
    const errorDesc = hashParams.get('error') || searchParams.get('error');

    if (errorDesc) {
      setError(errorDesc);
      return;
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

    setError('Missing HackLab SSO session tokens.');
  }, [searchParams, navigate]);

  if (error) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] text-[#111315] flex flex-col items-center justify-center p-4 text-center gap-4">
        <p className="text-sm text-[#C5221F]">{error}</p>
        <button
          type="button"
          onClick={() => navigate('/auth')}
          className="px-5 py-2.5 rounded-full bg-[#111315] text-white text-xs font-semibold cursor-pointer"
        >
          Back to Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#5F6368] flex items-center justify-center gap-2 text-sm">
      <Loader2 className="h-4 w-4 animate-spin text-[#1A73E8]" />
      <span>Completing HackLab Sign-In...</span>
    </div>
  );
}
