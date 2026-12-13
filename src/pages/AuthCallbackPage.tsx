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
      <div className="min-h-screen bg-[#090708] text-[#F5F7F8] flex flex-col items-center justify-center p-4 text-center gap-4">
        <p className="text-sm text-red-400">{error}</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-4 py-2 rounded-xl bg-amber-400 text-[#1A0808] text-xs font-bold cursor-pointer"
        >
          Back to HackRadar
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090708] text-[#F5F7F8] flex items-center justify-center gap-2 text-sm text-zinc-400">
      <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
      <span>Completing HackLab Sign-In...</span>
    </div>
  );
}
