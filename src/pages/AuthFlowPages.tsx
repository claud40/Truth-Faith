import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  MailCheck,
  ShieldAlert,
} from 'lucide-react';
import signinChildrenBg from '../assets/images/signin_children_bible_circle_1796753016379.jpg';
import { BrandLogo } from '../components/BrandLogo';
import { ApiError, apiClient } from '../services/apiClient';
import { evaluatePasswordStrength } from '../services/authFoundation';
import { PageRoute, UserProfile } from '../types/platform';

interface AuthFlowCommonProps {
  onNavigate: (page: PageRoute) => void;
}

export function ForgotPasswordPage({ onNavigate }: AuthFlowCommonProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [emailConfigured, setEmailConfigured] = useState<boolean>(true);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.forgotPassword(email.trim());
      setEmailConfigured(res.emailProviderConfigured);
      setSubmittedMessage(res.message);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to submit recovery request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 overflow-hidden bg-[#122643]">
      <img
        src={signinChildrenBg}
        alt="Children studying Scripture together"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03] blur-[2px] select-none pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#122643]/65 via-[#1C1917]/55 to-[#122643]/75"
      />

      <div className="relative z-10 w-full max-w-md bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E5DFD3] rounded-xl shadow-2xl p-6 sm:p-9 space-y-6">
        <div className="space-y-3 text-center">
          <div className="flex justify-center">
            <BrandLogo variant="dark" showWordmark={false} size="lg" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            Password Recovery
          </h1>
          <p className="text-sm text-[#57534E]">
            Enter the email address associated with your account to request a single-use recovery link.
          </p>
        </div>

        {submittedMessage ? (
          <div className="space-y-4">
            <div
              role="status"
              className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] space-y-2"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-5 h-5 text-[#1B365D] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-sm text-[#1C1917] leading-relaxed">
                  {submittedMessage}
                </p>
              </div>
              {!emailConfigured && (
                <p className="text-xs text-[#57534E] leading-relaxed pt-1 border-t border-[#E5DFD3]">
                  Transactional email (<code className="font-mono">SMTP_HOST</code> /{' '}
                  <code className="font-mono">EMAIL_WEBHOOK_URL</code>) is not yet configured in server environment secrets. For preview verification, the single-use recovery link has been written to the server console.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onNavigate('reset-password')}
                className="w-full px-4 py-2.5 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
              >
                Have a Recovery Token? Reset Password
              </button>
              <button
                type="button"
                onClick={() => onNavigate('signin')}
                className="w-full px-4 py-2.5 text-sm font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                Return to Sign In
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="forgot-email"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Email Address
              </label>
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] disabled:opacity-60 cursor-pointer"
            >
              {submitting && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {submitting ? 'Processing Request...' : 'Send Recovery Link'}
              </span>
            </button>
          </form>
        )}

        <div className="pt-3 border-t border-[#E5DFD3] text-center">
          <button
            type="button"
            onClick={() => onNavigate('signin')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:text-[#9A6B2F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Sign In</span>
          </button>
        </div>
      </div>
    </section>
  );
}

interface ResetPasswordPageProps {
  initialToken: string;
  onNavigate: (page: PageRoute) => void;
}

export function ResetPasswordPage({
  initialToken,
  onNavigate,
}: ResetPasswordPageProps) {
  const [token, setToken] = useState(initialToken);
  const [tokenValid, setTokenValid] = useState<boolean | null>(
    initialToken ? null : false
  );
  const [tokenCheckError, setTokenCheckError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const strength = evaluatePasswordStrength(password);

  useEffect(() => {
    if (!initialToken) return;
    let active = true;
    apiClient
      .verifyRecoveryToken(initialToken)
      .then((res) => {
        if (!active) return;
        setTokenValid(res.valid);
      })
      .catch((err) => {
        if (!active) return;
        setTokenValid(false);
        setTokenCheckError(
          err instanceof ApiError
            ? err.message
            : 'Recovery link is invalid or has expired.'
        );
      });
    return () => {
      active = false;
    };
  }, [initialToken]);

  const handleVerifyManualToken = async () => {
    setTokenCheckError(null);
    try {
      const res = await apiClient.verifyRecoveryToken(token.trim());
      setTokenValid(res.valid);
    } catch (err) {
      setTokenValid(false);
      setTokenCheckError(
        err instanceof ApiError ? err.message : 'Invalid or expired token.'
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (strength.errorMessage) {
      setSubmitError(strength.errorMessage);
      return;
    }
    if (password !== confirmPassword) {
      setSubmitError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.resetPassword({
        token: token.trim(),
        password,
        confirmPassword,
      });
      setCompleted(true);
    } catch (err) {
      setSubmitError(
        err instanceof ApiError ? err.message : 'Failed to reset password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 overflow-hidden bg-[#122643]">
      <div className="relative z-10 w-full max-w-md bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl shadow-2xl p-6 sm:p-9 space-y-6">
        <div className="space-y-2 text-center">
          <div className="w-11 h-11 rounded-full bg-[#F2EDE4] text-[#1B365D] flex items-center justify-center mx-auto">
            <KeyRound className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#1C1917]">
            Create a New Password
          </h1>
          <p className="text-sm text-[#57534E]">
            Verify your recovery token and set a strong new password.
          </p>
        </div>

        {completed ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] flex items-start gap-2.5">
              <CheckCircle2
                className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-sm text-[#1C1917]">
                Your password has been securely updated and all prior sessions were signed out.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('signin')}
              className="w-full px-5 py-3 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
            >
              Sign In with New Password
            </button>
          </div>
        ) : tokenValid !== true ? (
          <div className="space-y-4">
            {tokenCheckError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{tokenCheckError}</span>
              </div>
            )}
            <div className="space-y-1.5">
              <label
                htmlFor="recovery-token-input"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Recovery Verification Token
              </label>
              <input
                id="recovery-token-input"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste your recovery token"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
              />
            </div>
            <button
              type="button"
              onClick={handleVerifyManualToken}
              className="w-full px-4 py-2.5 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
            >
              Verify Recovery Request
            </button>
            <button
              type="button"
              onClick={() => onNavigate('forgot-password')}
              className="w-full px-4 py-2 text-xs font-semibold text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              Request a New Recovery Link
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {submitError && (
              <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {submitError}
              </p>
            )}
            <div className="space-y-1.5">
              <label
                htmlFor="reset-new-password"
                className="block text-sm font-medium text-[#1C1917]"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="reset-new-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8+ chars, upper, lower, number, symbol"
                  className="w-full pl-3.5 pr-11 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#57534E]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {password && (
                <p className="text-[11px] text-[#57534E]">
                  Strength: <strong>{strength.label}</strong>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reset-confirm-password"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Confirm New Password
              </label>
              <input
                id="reset-confirm-password"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full px-5 py-3 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Updating Password...' : 'Save New Password'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

interface VerifyEmailPageProps {
  initialToken: string;
  isAuthenticated: boolean;
  onVerifiedUserUpdate: (user: UserProfile) => void;
  onNavigate: (page: PageRoute) => void;
  onEnterDashboard: () => void;
}

export function VerifyEmailPage({
  initialToken,
  isAuthenticated,
  onVerifiedUserUpdate,
  onNavigate,
  onEnterDashboard,
}: VerifyEmailPageProps) {
  const [token, setToken] = useState(initialToken);
  const [loading, setLoading] = useState(Boolean(initialToken));
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runVerification = async (rawToken: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.verifyEmail(rawToken.trim());
      setVerifiedEmail(res.verifiedEmail);
      if (res.user) {
        onVerifiedUserUpdate(res.user);
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to verify this email token.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialToken) {
      void runVerification(initialToken);
    }
  }, [initialToken]);

  return (
    <section className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 bg-[#FAF8F4]">
      <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl shadow-lg p-7 sm:p-9 space-y-6 text-center">
        <div className="w-12 h-12 rounded-full bg-[#F2EDE4] text-[#1B365D] flex items-center justify-center mx-auto">
          <MailCheck className="w-6 h-6 text-[#9A6B2F]" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-2xl font-semibold text-[#1C1917]">
            Email Address Verification
          </h1>
          <p className="text-sm text-[#57534E]">
            Confirm your email address to verify your Truth &amp; Faith account.
          </p>
        </div>

        {loading ? (
          <div className="py-6 flex flex-col items-center gap-2 text-sm text-[#57534E]">
            <Loader2 className="w-6 h-6 animate-spin text-[#1B365D]" />
            <span>Verifying your email link...</span>
          </div>
        ) : verifiedEmail ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
              <p className="font-semibold">Email verified successfully</p>
              <p className="text-xs mt-1">{verifiedEmail} is now confirmed.</p>
            </div>
            {isAuthenticated ? (
              <button
                type="button"
                onClick={onEnterDashboard}
                className="w-full px-5 py-3 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
              >
                Continue to Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('signin')}
                className="w-full px-5 py-3 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
              >
                Sign In to Continue
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4 text-left">
            {error && (
              <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {error}
              </p>
            )}
            <div className="space-y-1.5">
              <label
                htmlFor="verify-email-token"
                className="block text-xs font-semibold text-[#1C1917]"
              >
                Verification Token
              </label>
              <input
                id="verify-email-token"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste verification token from your link"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
              />
            </div>
            <button
              type="button"
              onClick={() => runVerification(token)}
              disabled={!token.trim()}
              className="w-full px-5 py-2.5 text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] disabled:opacity-50 cursor-pointer"
            >
              Verify Email Address
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
