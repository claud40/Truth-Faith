import { FormEvent, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MailCheck,
  MonitorSmartphone,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { ApiError, apiClient } from '../../services/apiClient';
import { evaluatePasswordStrength } from '../../services/authFoundation';
import {
  ActiveSessionInfo,
  DashboardRoute,
  UserProfile,
} from '../../types/platform';

interface AccountSecuritySectionProps {
  profile: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
  onExportPersonalData: () => void;
  onNavigateDashboard: (route: DashboardRoute) => void;
  onSignedOutAll?: () => void;
}

export function AccountSecuritySection({
  profile,
  onUserUpdated,
  onExportPersonalData,
  onNavigateDashboard,
}: AccountSecuritySectionProps) {
  // Verification resend
  const [resendingVerify, setResendingVerify] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);

  // Email change form
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [emailConfirmPassword, setEmailConfirmPassword] = useState('');
  const [emailStatus, setEmailStatus] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [savingEmail, setSavingEmail] = useState(false);

  // Password change form
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  // Active sessions
  const [sessions, setSessions] = useState<ActiveSessionInfo[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  // Account deletion request
  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deletePhrase, setDeletePhrase] = useState('');
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteNotice, setDeleteNotice] = useState<string | null>(null);
  const [submittingDelete, setSubmittingDelete] = useState(false);

  const strength = evaluatePasswordStrength(newPassword);

  const loadSessions = async () => {
    setLoadingSessions(true);
    try {
      const res = await apiClient.getSessions();
      setSessions(res.sessions);
    } catch {
      setSessions([]);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    void loadSessions();
  }, []);

  const handleResendVerification = async () => {
    setResendingVerify(true);
    setVerifyNotice(null);
    try {
      const res = await apiClient.resendVerification();
      setVerifyNotice(res.message);
    } catch (err) {
      setVerifyNotice(
        err instanceof ApiError ? err.message : 'Unable to send verification link.'
      );
    } finally {
      setResendingVerify(false);
    }
  };

  const handleEmailChangeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    setEmailStatus(null);
    setSavingEmail(true);
    try {
      const res = await apiClient.requestEmailChange({
        currentPassword: emailConfirmPassword,
        newEmail: newEmail.trim(),
      });
      onUserUpdated(res.user);
      setEmailStatus(res.message);
      setNewEmail('');
      setEmailConfirmPassword('');
    } catch (err) {
      setEmailError(
        err instanceof ApiError ? err.message : 'Unable to request email update.'
      );
    } finally {
      setSavingEmail(false);
    }
  };

  const handlePasswordChangeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordStatus(null);

    if (strength.errorMessage) {
      setPasswordError(strength.errorMessage);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await apiClient.changePassword({
        currentPassword,
        newPassword,
        confirmPassword: confirmNewPassword,
      });
      setPasswordStatus(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      await loadSessions();
    } catch (err) {
      setPasswordError(
        err instanceof ApiError ? err.message : 'Failed to update password.'
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    setSessionNotice(null);
    try {
      await apiClient.revokeSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      setSessionNotice('Session signed out successfully.');
    } catch (err) {
      setSessionNotice(
        err instanceof ApiError ? err.message : 'Unable to revoke session.'
      );
    }
  };

  const handleRevokeOthers = async () => {
    setSessionNotice(null);
    try {
      const res = await apiClient.revokeOtherSessions();
      await loadSessions();
      setSessionNotice(
        res.revokedCount > 0
          ? `Signed out from ${res.revokedCount} other session(s).`
          : 'No other active sessions found.'
      );
    } catch (err) {
      setSessionNotice(
        err instanceof ApiError ? err.message : 'Unable to sign out other sessions.'
      );
    }
  };

  const handleRequestDeletion = async (e: FormEvent) => {
    e.preventDefault();
    setDeleteError(null);
    setDeleteNotice(null);
    setSubmittingDelete(true);
    try {
      const res = await apiClient.requestDeletion({
        currentPassword: deletePassword,
        confirmationPhrase: deletePhrase.trim(),
        reason: deleteReason.trim(),
      });
      onUserUpdated(res.user);
      setDeleteNotice(res.message);
      setDeletePassword('');
      setDeletePhrase('');
      setShowDeleteForm(false);
    } catch (err) {
      setDeleteError(
        err instanceof ApiError
          ? err.message
          : 'Unable to submit account deletion request.'
      );
    } finally {
      setSubmittingDelete(false);
    }
  };

  const handleCancelDeletion = async () => {
    try {
      const res = await apiClient.cancelDeletion();
      onUserUpdated(res.user);
      setDeleteNotice('Your pending account deletion request has been cancelled.');
    } catch {
      // Ignore error
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1 pb-4 border-b border-[#E5DFD3]">
        <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
          Account &amp; Security Management
        </h2>
        <p className="text-sm text-[#57534E]">
          Manage your verified email address, password, active sign-in sessions, personal data export, and account deletion requests.
        </p>
      </div>

      {/* Email Verification Status Banner */}
      <div className="p-4 sm:p-5 rounded-xl bg-[#FAF8F4] border border-[#E5DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          {profile.emailVerified ? (
            <CheckCircle2
              className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
          ) : (
            <MailCheck
              className="w-5 h-5 text-[#9A6B2F] shrink-0 mt-0.5"
              aria-hidden="true"
            />
          )}
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#1C1917]">
              Account Verification Status:{' '}
              <span
                className={
                  profile.emailVerified ? 'text-emerald-700' : 'text-[#9A6B2F]'
                }
              >
                {profile.emailVerified ? 'Verified' : 'Verification Pending'}
              </span>
            </p>
            <p className="text-xs text-[#57534E]">
              Primary email: <strong>{profile.email}</strong>
              {profile.pendingEmail && (
                <>
                  {' '}
                  · Pending change to <strong>{profile.pendingEmail}</strong>
                </>
              )}
            </p>
            {verifyNotice && (
              <p className="text-xs font-medium text-[#1B365D] pt-1">
                {verifyNotice}
              </p>
            )}
          </div>
        </div>

        {(!profile.emailVerified || profile.pendingEmail) && (
          <button
            type="button"
            disabled={resendingVerify}
            onClick={handleResendVerification}
            className="self-start sm:self-center px-3.5 py-2 text-xs font-semibold bg-[#FFFFFF] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {resendingVerify ? 'Sending...' : 'Resend Verification Link'}
          </button>
        )}
      </div>

      <div className="divide-y divide-[#E5DFD3] border border-[#E5DFD3] rounded-xl bg-[#FAF8F4]">
        {/* Manage Personal Information */}
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#1C1917]">
              Personal Information &amp; Profile Photo
            </p>
            <p className="text-xs text-[#57534E]">
              {profile.name} (@{profile.username}) · {profile.country} · Role:{' '}
              <strong>{profile.roleLabel}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateDashboard('profile')}
            className="self-start sm:self-center px-3.5 py-2 text-xs font-semibold bg-[#FFFFFF] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Edit Profile &amp; Photo
          </button>
        </div>

        {/* Change Email Address */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#1C1917] inline-flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
                <span>Change Email Address</span>
              </p>
              <p className="text-xs text-[#57534E]">
                Updating your email requires password confirmation and verification of the new address.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowEmailForm((prev) => !prev)}
              className="self-start sm:self-center px-3.5 py-2 text-xs font-semibold bg-[#FFFFFF] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showEmailForm ? 'Close' : 'Change Email'}
            </button>
          </div>

          {emailStatus && (
            <p className="text-xs font-medium text-[#1B365D] bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg p-3">
              {emailStatus}
            </p>
          )}

          {showEmailForm && (
            <form
              onSubmit={handleEmailChangeSubmit}
              className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5DFD3] space-y-3"
            >
              {emailError && (
                <p className="text-xs font-medium text-red-700">{emailError}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="New email address"
                  className="px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                />
                <input
                  type="password"
                  required
                  value={emailConfirmPassword}
                  onChange={(e) => setEmailConfirmPassword(e.target.value)}
                  placeholder="Confirm current password"
                  className="px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                />
              </div>
              <button
                type="submit"
                disabled={savingEmail}
                className="px-4 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] disabled:opacity-60 cursor-pointer"
              >
                {savingEmail ? 'Sending Verification...' : 'Send Email Verification'}
              </button>
            </form>
          )}
        </div>

        {/* Change Password */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#1C1917] inline-flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[#9A6B2F]" aria-hidden="true" />
                <span>Change Password</span>
              </p>
              <p className="text-xs text-[#57534E]">
                Rotate your password with server-side strength validation; automatically signs out other sessions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswordForm((prev) => !prev)}
              className="self-start sm:self-center px-3.5 py-2 text-xs font-semibold bg-[#FFFFFF] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showPasswordForm ? 'Close' : 'Update Password'}
            </button>
          </div>

          {passwordStatus && (
            <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              {passwordStatus}
            </p>
          )}

          {showPasswordForm && (
            <form
              onSubmit={handlePasswordChangeSubmit}
              className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5DFD3] space-y-3"
            >
              {passwordError && (
                <p className="text-xs font-medium text-red-700">{passwordError}</p>
              )}
              <div className="space-y-2.5">
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New strong password"
                    className="px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  />
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasswords((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                >
                  {showPasswords ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  <span>{showPasswords ? 'Hide passwords' : 'Show passwords'}</span>
                </button>
                {newPassword && (
                  <span className="text-xs text-[#57534E]">
                    Strength: <strong>{strength.label}</strong>
                  </span>
                )}
              </div>
              <button
                type="submit"
                disabled={savingPassword}
                className="px-4 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] disabled:opacity-60 cursor-pointer"
              >
                {savingPassword ? 'Updating...' : 'Save New Password'}
              </button>
            </form>
          )}
        </div>

        {/* Active Sessions Management */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#1C1917] inline-flex items-center gap-1.5">
                <MonitorSmartphone
                  className="w-4 h-4 text-[#9A6B2F]"
                  aria-hidden="true"
                />
                <span>Active Sessions</span>
              </p>
              <p className="text-xs text-[#57534E]">
                Review active sign-in sessions and sign out from other devices at any time.
              </p>
            </div>
            {sessions.length > 1 && (
              <button
                type="button"
                onClick={handleRevokeOthers}
                className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FFFFFF] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out Other Sessions</span>
              </button>
            )}
          </div>

          {sessionNotice && (
            <p className="text-xs font-medium text-[#1B365D]">{sessionNotice}</p>
          )}

          {loadingSessions ? (
            <div className="flex items-center gap-2 text-xs text-[#57534E]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading active sessions...</span>
            </div>
          ) : (
            <div className="space-y-2">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className="p-3 rounded-lg bg-[#FFFFFF] border border-[#E5DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-[#1C1917] flex items-center gap-2">
                      <span>{sess.deviceLabel}</span>
                      {sess.isCurrent && (
                        <span className="text-[11px] font-semibold text-[#1B365D] bg-[#F2EDE4] px-2 py-0.5 rounded">
                          Current Session
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-[#57534E]">
                      IP: {sess.ipAddress} · Last active:{' '}
                      {new Date(sess.lastActiveAt).toLocaleString()}
                    </p>
                  </div>
                  {!sess.isCurrent && (
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(sess.id)}
                      className="self-start sm:self-center px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 bg-red-50 rounded-lg hover:bg-red-100 cursor-pointer"
                    >
                      Sign Out Device
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Download Personal Information */}
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#1C1917]">
              Request a Copy of Your Personal Information
            </p>
            <p className="text-xs text-[#57534E]">
              Download your account profile, settings, sessions history, authored records, collections, and private notes as JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportPersonalData}
            className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export JSON Copy</span>
          </button>
        </div>

        {/* Request Account Deletion */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-red-700 inline-flex items-center gap-1.5">
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Request Account Deletion</span>
              </p>
              <p className="text-xs text-[#57534E]">
                {profile.accountStatus === 'deletion_requested'
                  ? 'A deletion request is currently pending administrator review.'
                  : 'Submit a confirmed request to permanently remove your Truth & Faith account.'}
              </p>
            </div>
            {profile.accountStatus === 'deletion_requested' ? (
              <button
                type="button"
                onClick={handleCancelDeletion}
                className="self-start sm:self-center px-3.5 py-2 text-xs font-semibold bg-[#FFFFFF] border border-[#E5DFD3] text-[#1B365D] rounded-lg hover:bg-[#F2EDE4] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cancel Deletion Request
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowDeleteForm((prev) => !prev)}
                className="self-start sm:self-center px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {showDeleteForm ? 'Close' : 'Request Deletion'}
              </button>
            )}
          </div>

          {deleteNotice && (
            <p className="text-xs font-medium text-[#1B365D] bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg p-3 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#9A6B2F]" />
              <span>{deleteNotice}</span>
            </p>
          )}

          {showDeleteForm && (
            <form
              onSubmit={handleRequestDeletion}
              className="p-4 rounded-xl bg-[#FFFFFF] border border-red-200 space-y-3"
            >
              <div className="flex items-start gap-2 text-xs text-red-800">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                  This logs an official account deletion request. Enter your password and type <strong>DELETE</strong> to confirm.
                </p>
              </div>
              {deleteError && (
                <p className="text-xs font-medium text-red-700">{deleteError}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="password"
                  required
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Current password"
                  className="px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                />
                <input
                  type="text"
                  required
                  value={deletePhrase}
                  onChange={(e) => setDeletePhrase(e.target.value)}
                  placeholder="Type DELETE to confirm"
                  className="px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                />
              </div>
              <input
                type="text"
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="Optional reason for leaving"
                className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
              />
              <button
                type="submit"
                disabled={submittingDelete}
                className="px-4 py-2 text-xs font-semibold bg-red-700 text-[#FAF8F4] rounded-lg hover:bg-red-800 disabled:opacity-60 cursor-pointer"
              >
                {submittingDelete
                  ? 'Submitting Request...'
                  : 'Confirm Account Deletion Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
