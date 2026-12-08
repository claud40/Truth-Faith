import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Trash2,
} from 'lucide-react';
import signupFellowshipBg from '../assets/images/signup_fellowship_circle_1796752830843.jpg';
import { BrandLogo } from '../components/BrandLogo';
import { ApiError, AuthSessionResponse, apiClient } from '../services/apiClient';
import {
  COUNTRY_OPTIONS,
  evaluatePasswordStrength,
  validateSignUpInput,
} from '../services/authFoundation';
import { AuthProviderStatus, PageRoute } from '../types/platform';

interface SignUpPageProps {
  providers: AuthProviderStatus;
  onNavigate: (page: PageRoute) => void;
  onAuthSuccess: (response: AuthSessionResponse) => void;
}

export function SignUpPage({
  providers,
  onNavigate,
  onAuthSuccess,
}: SignUpPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('United States');
  const [avatarDataUrl, setAvatarDataUrl] = useState<string>('');
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [bgLoadError, setBgLoadError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const strength = evaluatePasswordStrength(password);

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setAvatarError('Please upload a PNG, JPEG, or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Profile picture must be smaller than 2 MB.');
      return;
    }
    setAvatarError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const validation = validateSignUpInput({
      fullName,
      username,
      email,
      country,
      password,
      confirmPassword,
      acceptedTerms,
      acceptedPrivacy,
    });
    if (!validation.valid) {
      setErrors(validation.errors as Record<string, string>);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await apiClient.register({
        fullName: fullName.trim(),
        username: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        country: country.trim(),
        password,
        confirmPassword,
        avatarDataUrl: avatarDataUrl || undefined,
        acceptedTerms,
        acceptedPrivacy,
      });
      onAuthSuccess(response);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.fieldErrors) {
          setErrors(err.fieldErrors);
        }
      } else {
        setServerError('Unable to reach authentication service. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-10 sm:py-16 lg:py-20 px-4 sm:px-6 overflow-hidden bg-[#122643]">
      {/* Full-page Background Photograph */}
      {!bgLoadError && (
        <img
          src={signupFellowshipBg}
          alt="A diverse group of adults seated in a welcoming circle studying an open Bible together"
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

      {/* Registration Panel */}
      <div className="relative z-10 w-full max-w-lg bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E5DFD3] rounded-xl shadow-2xl p-6 sm:p-9 space-y-6">
        <div className="space-y-2.5 text-center">
          <div className="flex justify-center">
            <BrandLogo variant="dark" showWordmark={false} size="lg" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] text-balance">
            Create Your Account
          </h1>
          <p className="text-sm text-[#57534E]">
            Discover. Share. Learn. Grow in Faith.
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
          {/* Optional Profile Picture */}
          <div className="flex items-center gap-4 p-3 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3]">
            <div className="w-12 h-12 rounded-full bg-[#1B365D] text-[#FAF8F4] flex items-center justify-center overflow-hidden shrink-0 border border-[#E5DFD3]">
              {avatarDataUrl ? (
                <img
                  src={avatarDataUrl}
                  alt="Selected profile avatar preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Camera className="w-5 h-5 text-[#D4A359]" aria-hidden="true" />
              )}
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <p className="text-xs font-semibold text-[#1C1917]">
                Profile Picture (Optional)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  id="signup-avatar"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarChange}
                  className="sr-only"
                />
                <label
                  htmlFor="signup-avatar"
                  className="px-2.5 py-1 text-xs font-medium bg-[#FFFFFF] border border-[#E5DFD3] text-[#1B365D] rounded hover:bg-[#F2EDE4] cursor-pointer"
                >
                  {avatarDataUrl ? 'Change Photo' : 'Choose Image'}
                </label>
                {avatarDataUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarDataUrl('');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs text-red-700 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
              {avatarError && (
                <p className="text-[11px] text-red-700 font-medium">{avatarError}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="signup-name"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Hannah Grace"
                className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#1B365D] ${
                  errors.fullName ? 'border-red-700' : 'border-[#E5DFD3]'
                }`}
                aria-invalid={Boolean(errors.fullName)}
              />
              {errors.fullName && (
                <p className="text-xs text-red-700 font-medium">{errors.fullName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="signup-username"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Username
              </label>
              <input
                id="signup-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))
                }
                placeholder="hannah_grace"
                className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#1B365D] ${
                  errors.username ? 'border-red-700' : 'border-[#E5DFD3]'
                }`}
                aria-invalid={Boolean(errors.username)}
              />
              {errors.username && (
                <p className="text-xs text-red-700 font-medium">{errors.username}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="signup-email"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#1B365D] ${
                  errors.email ? 'border-red-700' : 'border-[#E5DFD3]'
                }`}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && (
                <p className="text-xs text-red-700 font-medium">{errors.email}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="signup-country"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Country
              </label>
              <select
                id="signup-country"
                autoComplete="country-name"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border rounded-lg text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1B365D] ${
                  errors.country ? 'border-red-700' : 'border-[#E5DFD3]'
                }`}
              >
                {COUNTRY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.country && (
                <p className="text-xs text-red-700 font-medium">{errors.country}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="signup-password"
              className="block text-sm font-medium text-[#1C1917]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 chars, upper, lower, number & symbol"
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

            {/* Password Strength Meter */}
            {password.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#57534E]">Password Strength</span>
                  <span
                    className={`font-semibold ${
                      strength.score >= 4
                        ? 'text-emerald-700'
                        : strength.score >= 3
                          ? 'text-[#1B365D]'
                          : 'text-[#9A6B2F]'
                    }`}
                  >
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {[1, 2, 3, 4].map((step) => (
                    <span
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
                        strength.score >= step
                          ? strength.score >= 4
                            ? 'bg-emerald-600'
                            : 'bg-[#1B365D]'
                          : 'bg-[#E5DFD3]'
                      }`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-[#57534E]">
                  <span className="inline-flex items-center gap-1">
                    <Check
                      className={`w-3 h-3 ${strength.checks.minLength ? 'text-emerald-700' : 'text-[#E5DFD3]'}`}
                    />
                    8+ characters
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Check
                      className={`w-3 h-3 ${strength.checks.hasUpperAndLower ? 'text-emerald-700' : 'text-[#E5DFD3]'}`}
                    />
                    Upper &amp; lowercase
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Check
                      className={`w-3 h-3 ${strength.checks.hasNumber ? 'text-emerald-700' : 'text-[#E5DFD3]'}`}
                    />
                    At least 1 number
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Check
                      className={`w-3 h-3 ${strength.checks.hasSpecial ? 'text-emerald-700' : 'text-[#E5DFD3]'}`}
                    />
                    Special character
                  </span>
                </div>
              </div>
            )}

            {errors.password && (
              <p className="text-xs text-red-700 font-medium">{errors.password}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="signup-confirm"
              className="block text-sm font-medium text-[#1C1917]"
            >
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="signup-confirm"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className={`w-full pl-3.5 pr-11 py-2.5 text-sm bg-[#FAF8F4] border rounded-lg text-[#1C1917] placeholder:text-[#57534E]/60 focus:outline-none focus:ring-2 focus:ring-[#1B365D] ${
                  errors.confirmPassword ? 'border-red-700' : 'border-[#E5DFD3]'
                }`}
                aria-invalid={Boolean(errors.confirmPassword)}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                aria-label={
                  showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                }
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-red-700 font-medium">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* Separate Terms & Conditions and Privacy Policy acceptances */}
          <div className="pt-1 space-y-2">
            <label className="flex items-start gap-2.5 text-xs text-[#57534E] leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-[#E5DFD3] text-[#1B365D] focus:ring-[#1B365D]"
              />
              <span>
                I accept the{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('terms')}
                  className="font-semibold text-[#1B365D] hover:underline cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
                .
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-[#57534E] leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedPrivacy}
                onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-[#E5DFD3] text-[#1B365D] focus:ring-[#1B365D]"
              />
              <span>
                I accept the{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="font-semibold text-[#1B365D] hover:underline cursor-pointer"
                >
                  Privacy Policy
                </button>
                .
              </span>
            </label>

            {errors.terms && (
              <p className="text-xs text-red-700 font-medium">{errors.terms}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
          </button>
        </form>

        {/* Google Registration Provider */}
        <div className="pt-3 border-t border-[#E5DFD3] space-y-2">
          {providers.googleEnabled ? (
            <a
              href="/api/auth/google/start"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1C1917] rounded-lg hover:bg-[#F2EDE4] transition-colors"
            >
              <span>Continue with Google</span>
            </a>
          ) : (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] text-center space-y-0.5">
              <p className="text-xs font-medium text-[#57534E]">
                Google Registration Not Configured
              </p>
              <p className="text-[11px] text-[#57534E]/80">
                Set server <code className="font-mono">GOOGLE_CLIENT_ID</code> and{' '}
                <code className="font-mono">GOOGLE_CLIENT_SECRET</code> to enable Google Sign-Up.
              </p>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-[#E5DFD3] text-center text-sm text-[#57534E]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('signin')}
            className="font-semibold text-[#1B365D] hover:text-[#9A6B2F] transition-colors cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </div>
    </section>
  );
}
