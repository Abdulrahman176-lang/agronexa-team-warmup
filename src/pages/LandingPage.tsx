import { Sprout, ShieldCheck, Zap, ListChecks } from 'lucide-react';

export default function LandingPage({ onGetStarted }: { onGetStarted?: () => void }) {
  const startProps = onGetStarted ? { onClick: onGetStarted } : { href: '/?auth=1' };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100 flex flex-col">
      <header className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-green-700">
            <Sprout className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg text-green-950">AgroNexa</span>
        </div>
        <button
          type="button"
          {...startProps}
          className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 transition"
        >
          Sign In
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="max-w-3xl text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-white px-3 py-1 text-xs font-medium text-green-800 mb-6">
            <Zap className="w-3.5 h-3.5" />
            ATF AI Challenge Team Warmup
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-green-950 tracking-tight leading-tight mb-5">
            Stay on top of every task, from field to finish.
          </h1>
          <p className="text-base sm:text-lg text-green-800/80 leading-relaxed mb-8 max-w-xl mx-auto">
            AgroNexa Task Manager helps you plan, prioritize, and complete your work with a clean dashboard, due dates,
            priorities, and progress tracking — all secured to your own private account.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
            <button
              type="button"
              {...startProps}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 transition shadow-sm"
            >
              Get Started Free
            </button>
            <button
              type="button"
              {...startProps}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-green-300 bg-white px-6 py-3 text-sm font-semibold text-green-800 hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-600 transition"
            >
              Try the Demo Account
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            <div className="bg-white rounded-xl border border-green-100 p-5 shadow-sm">
              <ShieldCheck className="w-6 h-6 text-green-700 mb-3" />
              <h2 className="font-semibold text-green-950 mb-1">Private & Secure</h2>
              <p className="text-sm text-green-800/80 leading-relaxed">
                Your tasks are protected with authenticated accounts and can only be seen by you.
              </p>
            </div>
            <div className="bg-white rounded-xl border border-green-100 p-5 shadow-sm">
              <ListChecks className="w-6 h-6 text-green-700 mb-3" />
              <h2 className="font-semibold text-green-950 mb-1">Full Task Control</h2>
              <p className="text-sm text-green-800/80 leading-relaxed">
                Create, edit, complete, and reopen tasks with priorities and due dates.
              </p>
            </div>
            <div className="bg-white rounded-xl border border-green-100 p-5 shadow-sm">
              <Zap className="w-6 h-6 text-green-700 mb-3" />
              <h2 className="font-semibold text-green-950 mb-1">Live Progress</h2>
              <p className="text-sm text-green-800/80 leading-relaxed">
                See your completion percentage and recent activity update instantly.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-green-700/70">
        AgroNexa Task Manager — built for the ATF AI Challenge Team Warmup
      </footer>
    </div>
  );
}
