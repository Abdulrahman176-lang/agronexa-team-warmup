import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import AuthPage from '@/pages/AuthPage';
import DashboardPage from '@/pages/DashboardPage';
import LandingPage from '@/pages/LandingPage';
import { Loader2 } from 'lucide-react';

function AppRoutes() {
  const { session, loading } = useAuth();
  const [showAuth, setShowAuth] = useState(() => new URLSearchParams(window.location.search).has('auth'));

  useEffect(() => {
    function syncAuthFlag() {
      setShowAuth(new URLSearchParams(window.location.search).has('auth'));
    }
    window.addEventListener('popstate', syncAuthFlag);
    return () => window.removeEventListener('popstate', syncAuthFlag);
  }, []);

  function navigateToAuth() {
    window.history.pushState({}, '', '/?auth=1');
    setShowAuth(true);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-3 text-green-700">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p className="text-sm font-medium">Loading AgroNexa...</p>
        </div>
      </div>
    );
  }

  if (session) return <DashboardPage />;
  if (showAuth) return <AuthPage />;
  return <LandingPage onGetStarted={navigateToAuth} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
