import { FormEvent, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import signinChildrenBg from '../assets/images/signin_children_bible_circle_1796753016379.jpg';
import { BrandLogo } from '../components/BrandLogo';
import { ApiError, AuthSessionResponse, apiClient } from '../services/apiClient';
import {
  COUNTRY_OPTIONS,
  validateSignInInput,
} from '../services/authFoundation';
import { AuthProviderStatus, PageRoute } from '../types/platform';

interface SignInPageProps {
  providers: AuthProviderStatus;
  onNavigate: (page: PageRoute) => void;
  onAuthSuccess: (response: AuthSessionResponse) => void;
}

export function SignInPage({
  providers,
  onNavigate,
  onAuthSuccess,
}: SignInPageProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [bgLoadError, setBgLoadError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});

  // First-Run Administrator Claim state (only shown when no admin exists yet)
  const [showAdminSetup, setShowAdminSetup] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminCountry, setAdminCountry] = useState('United States');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);
  const [claimingAdmin, setClaimingAdmin] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const validation = validateSignInInput({ identifier, password });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await apiClient.login({
        identifier: identifier.trim(),
        password,
        rememberMe,
      });
      onAuthSuccess(response);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError('Unable to reach authentication server. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    setClaimingAdmin(true);
    try {
      const response = await apiClient.claimInitialAdmin({
        fullName: adminName.trim(),
        username: adminUsername.trim().toLowerCase(),
        email: adminEmail.trim().toLowerCase(),
        country: adminCountry,
        password: adminPassword,
        passcode: adminPasscode.trim() || undefined,
      });
      onAuthSuccess(response);
    } catch (err) {
      setAdminError(
        err instanceof ApiError
          ? err.message
          : 'Failed to claim initial administrator account.'
      );
    } finally {
      setClaimingAdmin(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-10 sm:py-16 lg:py-20 px-4 sm:px-6 overflow-hidden bg-[#122643]">
      {/* Full-page Background Photograph */}
      {!bgLoadError && (
        <img
          src={signinChildrenBg}
          alt="A diverse group of children seated in a welcoming circle studying an open Bible together"
          referrerPolicy="no-referrer"
          onError={() => setBgLoadError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03] blur-[2px] select-none pointer-events-none"
        />
      )}

      {/* Subtle Warm Dark Overlay Scrim for Form Contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#122643]/60 via-[#1C1917]/50 to-[#122643]/70"
      />

      {/* Sign In Panel */}
      <div className="relative z-10 w-full max-w-md bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E5DFD3] rounded-xl shadow-2xl p-6 sm:p-9 space-y-6">
        <div className="space-y-3 text-center">
          <div className="flex justify-center">
            <BrandLogo variant="dark" showWordmark={false} size="lg" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] text-balance">
            Sign In to Truth &amp; Faith
          </h1>
          <p className="text-sm text-[#57534E]">
            Welcome back. Sign in with your email address or username.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="signin-identifier"
              className="block text-sm font-medium text-[#1C1917]"
            >
              Email Address or Username
            </label>
            <input
              id="signin-identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com or username"
              className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#1B365D] ${
                errors.identifier ? 'border-red-700' : 'border-[#E5DFD3]'
              }`}
              aria-invalid={Boolean(errors.identifier)}
            />
            {errors.identifier && (
              <p className="text-xs text-red-700 font-medium">
                {errors.identifier}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="signin-password"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="text-xs font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={`w-full pl-3.5 pr-11 py-2.5 text-sm bg-[#FAF8F4] border rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#1B365D] ${
                  errors.password ? 'border-red-700' : 'border-[#E5DFD3]'
                }`}
                aria-invalid={Boolean(errors.password)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-700 font-medium">{errors.password}</p>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs text-[#57534E] cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-[#E5DFD3] text-[#1B365D] focus:ring-[#1B365D]"
            />
            <span>Remember me on this device for 30 days</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting && (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            )}
            <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>

        {/* Google Sign-In Provider */}
        <div className="pt-3 border-t border-[#E5DFD3]">
          {providers.googleEnabled ? (
            <a
              href="/api/auth/google/start"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] transition-colors"
            >
              <span>Sign In with Google</span>
            </a>
          ) : (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] text-center space-y-0.5">
              <p className="text-xs font-medium text-[#57534E]">
                Google Sign-In Ready for Server Credentials
              </p>
              <p className="text-[11px] text-[#57534E]/80">
                Add <code className="font-mono">GOOGLE_CLIENT_ID</code> &amp;{' '}
                <code className="font-mono">GOOGLE_CLIENT_SECRET</code> to enable.
              </p>
            </div>
          )}
        </div>

        {/* First-Run Administrator Bootstrap (shown ONLY when 0 administrator accounts exist) */}
        {!providers.hasAdminAccount && (
          <div className="pt-3 border-t border-[#E5DFD3] space-y-3">
            <button
              type="button"
              onClick={() => setShowAdminSetup((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold bg-[#F2EDE4] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#E5DFD3]/70 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
                <span>First-Run Administrator Setup</span>
              </span>
              {showAdminSetup ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showAdminSetup && (
              <form
                onSubmit={handleClaimAdmin}
                className="p-4 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] space-y-3"
              >
                <p className="text-xs text-[#57534E] leading-relaxed">
                  No administrator account exists yet. Create the initial platform Administrator account below (this form locks permanently once claimed).
                </p>

                {adminError && (
                  <p className="text-xs text-red-700 font-medium">{adminError}</p>
                )}

                <input
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="Administrator Full Name"
                  className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={adminUsername}
                    onChange={(e) =>
                      setAdminUsername(
                        e.target.value.toLowerCase().replace(/\s+/g, '')
                      )
                    }
                    placeholder="admin_username"
                    className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  />
                  <select
                    value={adminCountry}
                    onChange={(e) => setAdminCountry(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  >
                    {COUNTRY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@example.org"
                  className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                />
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Strong password (8+ chars, mixed case, num, symbol)"
                  className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                />
                {providers.adminBootstrapEnvSet && (
                  <input
                    type="password"
                    required
                    value={adminPasscode}
                    onChange={(e) => setAdminPasscode(e.target.value)}
                    placeholder="Server ADMIN_BOOTSTRAP_PASSCODE"
                    className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  />
                )}
                <button
                  type="submit"
                  disabled={claimingAdmin}
                  className="w-full px-3.5 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] disabled:opacity-60 cursor-pointer"
                >
                  {claimingAdmin
                    ? 'Initializing Administrator...'
                    : 'Claim Administrator Account'}
                </button>
              </form>
            )}
          </div>
        )}

        <div className="pt-3 border-t border-[#E5DFD3] text-center text-sm text-[#57534E]">
          New to Truth &amp; Faith?{' '}
          <button
            type="button"
            onClick={() => onNavigate('signup')}
            className="font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors cursor-pointer"
          >
            Create an account
          </button>
        </div>
      </div>
    </section>
  );
}
