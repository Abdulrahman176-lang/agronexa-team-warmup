import { Sprout, Loader2, AlertCircle, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { validateName, validateEmail, validatePassword } from '@/lib/validation';

type Mode = 'login' | 'register';

function FieldError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="mt-1 text-sm text-red-700 flex items-start gap-1" role="alert">
      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
      {message}
    </p>
  );
}

export default function AuthPage() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function switchMode(next: Mode) {
    setMode(next);
    setFieldErrors({});
    setFormError(null);
    setSuccessMessage(null);
    setPassword('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const errors: Record<string, string> = {};
    if (mode === 'register') {
      const nameErr = validateName(name);
      if (nameErr) errors.name = nameErr;
    }
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;
    const passwordErr = validatePassword(password);
    if (passwordErr) errors.password = passwordErr;
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    if (mode === 'login') {
      const { error } = await signIn(email.trim(), password);
      if (error) setFormError(error);
    } else {
      const { error } = await signUp(name.trim(), email.trim(), password);
      if (error) {
        setFormError(error);
      } else {
        setSuccessMessage('Account created! You are now signed in.');
      }
    }
    setSubmitting(false);
  }

  const inputClass =
    'w-full rounded-lg border border-green-200 bg-white px-3 py-2.5 text-sm text-green-950 placeholder:text-green-600/50 focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600 transition';

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-green-700 shadow-lg shadow-green-700/20 mb-4">
            <Sprout className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-green-950 tracking-tight">AgroNexa</h1>
          <p className="text-sm text-green-700 mt-1 font-medium">Task Manager</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-green-900/5 border border-green-100 p-6 sm:p-8">
          <div className="flex mb-6 rounded-lg bg-green-50 p-1 gap-1" role="tablist">
            {(['login', 'register'] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
                  mode === m ? 'bg-green-700 text-white shadow' : 'text-green-800 hover:bg-green-100'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {formError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-start gap-2" role="alert">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{formError}</span>
              <button type="button" onClick={() => setFormError(null)} aria-label="Dismiss error" className="ml-auto text-red-500 hover:text-red-700">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {successMessage && (
            <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800" role="status">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <div className="mb-4">
                <label htmlFor="name" className="block text-sm font-medium text-green-900 mb-1.5">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Farmer"
                  className={inputClass}
                  aria-invalid={!!fieldErrors.name}
                  aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                />
                <div id="name-error">
                  <FieldError message={fieldErrors.name ?? null} />
                </div>
              </div>
            )}

            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-medium text-green-900 mb-1.5">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
                aria-invalid={!!fieldErrors.email}
                aria-describedby={fieldErrors.email ? 'email-error' : undefined}
              />
              <div id="email-error">
                <FieldError message={fieldErrors.email ?? null} />
              </div>
            </div>

            <div className="mb-6">
              <label htmlFor="password" className="block text-sm font-medium text-green-900 mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'At least 8 chars, 1 upper, 1 number, 1 symbol' : 'Your password'}
                className={inputClass}
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? 'password-error' : undefined}
              />
              <div id="password-error">
                <FieldError message={fieldErrors.password ?? null} />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 rounded-lg bg-green-50 border border-green-100 px-4 py-3">
            <p className="text-xs font-semibold text-green-900 mb-1">Demo / evaluator account</p>
            <p className="text-xs text-green-800 leading-relaxed">
              Email: <span className="font-mono font-medium">atf.demo@agronexa.app</span>
              <br />
              Password: <span className="font-mono font-medium">ATFdemo2026!</span>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-green-700/70 mt-6">AgroNexa Task Manager — ATF AI Challenge Team Warmup</p>
      </div>
    </div>
  );
}
