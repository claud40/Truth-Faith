import { FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Loader2,
  Plus,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { ApiError, apiClient } from '../../services/apiClient';
import {
  AdminAuditLogEntry,
  AdminUserSummary,
  UserProfile,
  UserRole,
} from '../../types/platform';

interface AdminPageProps {
  profile: UserProfile;
  categories: string[];
  onCategoriesUpdated: (categories: string[]) => void;
}

export function AdminPage({
  profile,
  categories,
  onCategoriesUpdated,
}: AdminPageProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    verifiedUsers: 0,
    deletionRequests: 0,
    openReports: 0,
    pendingArticles: 0,
  });
  const [systemStatus, setSystemStatus] = useState<{
    appliedMigrations: string[];
    emailProviderConfigured: boolean;
    googleEnabled: boolean;
    httpsDetected: boolean;
  } | null>(null);

  const [newCategory, setNewCategory] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.getAdminOverview();
      setUsers(data.users);
      setAuditLogs(data.auditLogs);
      setStats(data.stats);
      setSystemStatus(data.systemStatus);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load administrator console.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  const handleRoleChange = async (userId: string, nextRole: UserRole) => {
    setNotice(null);
    setError(null);
    try {
      await apiClient.updateUserRole(userId, nextRole);
      setNotice('User role updated on the backend.');
      await loadOverview();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to update user role.'
      );
    }
  };

  const handleStatusChange = async (
    userId: string,
    status: 'active' | 'suspended'
  ) => {
    setNotice(null);
    setError(null);
    try {
      await apiClient.updateUserStatus(userId, status);
      setNotice(`Account status updated to ${status}.`);
      await loadOverview();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to update user status.'
      );
    }
  };

  const handleDeleteUser = async (userId: string) => {
    setNotice(null);
    setError(null);
    try {
      await apiClient.deleteUserAccount(userId);
      setNotice('User account permanently removed.');
      await loadOverview();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to remove user account.'
      );
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    setError(null);
    setNotice(null);
    try {
      const res = await apiClient.addCategory(newCategory.trim());
      onCategoriesUpdated(res.categories);
      setNewCategory('');
      setNotice('Category added.');
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to add category.'
      );
    }
  };

  const handleDeleteCategory = async (name: string) => {
    setError(null);
    try {
      const res = await apiClient.deleteCategory(name);
      onCategoriesUpdated(res.categories);
      setNotice(`Category "${name}" removed.`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to delete category.'
      );
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2 pb-6 border-b border-[#E5DFD3]">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#9A6B2F]">
          Platform Administration &amp; RBAC
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
          Users, roles, categories &amp; security
        </h1>
        <p className="text-sm sm:text-base text-[#57534E]">
          Server-enforced role administration, deletion request fulfillment, category management, and security audit trail.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="p-4 rounded-xl bg-[#FFFFFF] border border-[#9A6B2F]/40 text-sm font-medium text-[#1B365D] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#9A6B2F] shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#57534E]">
          <Loader2 className="w-5 h-5 animate-spin text-[#1B365D]" />
          <span>Loading platform administration data...</span>
        </div>
      ) : (
        <>
          {/* Key Admin Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5DFD3]">
              <p className="text-xs text-[#57534E]">Registered Users</p>
              <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums mt-1">
                {stats.totalUsers}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5DFD3]">
              <p className="text-xs text-[#57534E]">Verified Emails</p>
              <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums mt-1">
                {stats.verifiedUsers}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5DFD3]">
              <p className="text-xs text-[#57534E]">Pending Articles</p>
              <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums mt-1">
                {stats.pendingArticles}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5DFD3]">
              <p className="text-xs text-[#57534E]">Open Reports</p>
              <p className="font-serif text-2xl font-semibold text-[#1C1917] tabular-nums mt-1">
                {stats.openReports}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5DFD3]">
              <p className="text-xs text-[#57534E]">Deletion Requests</p>
              <p className="font-serif text-2xl font-semibold text-red-700 tabular-nums mt-1">
                {stats.deletionRequests}
              </p>
            </div>
          </div>

          {/* Users & Role Assignment Table */}
          <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5DFD3]">
              <h2 className="font-serif text-xl font-semibold text-[#1C1917] inline-flex items-center gap-2">
                <Users className="w-5 h-5 text-[#9A6B2F]" aria-hidden="true" />
                <span>User Accounts &amp; Role Permissions</span>
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E5DFD3] text-[#57534E]">
                    <th className="py-2.5 pr-4 font-semibold">Member</th>
                    <th className="py-2.5 pr-4 font-semibold">Email / Status</th>
                    <th className="py-2.5 pr-4 font-semibold">Role</th>
                    <th className="py-2.5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DFD3]">
                  {users.map((u) => {
                    const isSelf = u.id === profile.id;
                    return (
                      <tr key={u.id}>
                        <td className="py-3 pr-4 align-top">
                          <p className="font-semibold text-[#1C1917]">
                            {u.fullName}{' '}
                            {isSelf && (
                              <span className="text-[11px] text-[#9A6B2F]">(You)</span>
                            )}
                          </p>
                          <p className="text-xs text-[#57534E]">
                            @{u.username} · {u.country}
                          </p>
                        </td>
                        <td className="py-3 pr-4 align-top">
                          <p className="text-[#1C1917]">{u.email}</p>
                          <p className="text-xs text-[#57534E]">
                            {u.emailVerified ? 'Verified' : 'Unverified'} ·{' '}
                            <span
                              className={
                                u.accountStatus === 'active'
                                  ? 'text-emerald-700'
                                  : 'text-red-700 font-semibold'
                              }
                            >
                              {u.accountStatus}
                            </span>
                          </p>
                          {u.deletionReason && (
                            <p className="text-[11px] text-red-700 mt-0.5">
                              Deletion reason: {u.deletionReason}
                            </p>
                          )}
                        </td>
                        <td className="py-3 pr-4 align-top">
                          <select
                            aria-label={`Role for ${u.fullName}`}
                            value={u.roleId}
                            onChange={(e) =>
                              handleRoleChange(u.id, e.target.value as UserRole)
                            }
                            className="px-2.5 py-1.5 text-xs bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                          >
                            <option value="registered_user">Registered User</option>
                            <option value="contributor">Contributor</option>
                            <option value="editor">Editor</option>
                            <option value="administrator">Administrator</option>
                          </select>
                        </td>
                        <td className="py-3 align-top text-right space-x-2 whitespace-nowrap">
                          {!isSelf && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(
                                    u.id,
                                    u.accountStatus === 'suspended'
                                      ? 'active'
                                      : 'suspended'
                                  )
                                }
                                className="px-2.5 py-1 text-xs font-medium bg-[#FAF8F4] border border-[#E5DFD3] text-[#1B365D] rounded hover:bg-[#F2EDE4] cursor-pointer"
                              >
                                {u.accountStatus === 'suspended'
                                  ? 'Restore'
                                  : 'Suspend'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u.id)}
                                className="px-2.5 py-1 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded hover:bg-red-100 cursor-pointer"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Categories Management & Infrastructure Readiness */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4">
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                Platform Categories
              </h2>
              <form onSubmit={handleAddCategory} className="flex gap-2">
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="New content category..."
                  className="flex-1 px-3 py-2 text-sm bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
                  >
                    <span>{cat}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${cat}`}
                      onClick={() => handleDeleteCategory(cat)}
                      className="text-[#57534E] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </section>

            <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4">
              <h2 className="font-serif text-xl font-semibold text-[#1C1917] inline-flex items-center gap-2">
                <Database className="w-5 h-5 text-[#9A6B2F]" aria-hidden="true" />
                <span>Backend &amp; Security Readiness</span>
              </h2>
              {systemStatus && (
                <div className="space-y-2.5 text-xs sm:text-sm text-[#57534E]">
                  <p>
                    <strong className="text-[#1C1917]">Database Migrations:</strong>{' '}
                    {systemStatus.appliedMigrations.join(', ')}
                  </p>
                  <p>
                    <strong className="text-[#1C1917]">HTTPS Transport:</strong>{' '}
                    {systemStatus.httpsDetected
                      ? 'HTTPS proxy detected'
                      : 'Local HTTP development'}
                  </p>
                  <p>
                    <strong className="text-[#1C1917]">
                      Transactional Email Provider:
                    </strong>{' '}
                    {systemStatus.emailProviderConfigured
                      ? 'Configured'
                      : 'Pending SMTP_HOST or EMAIL_WEBHOOK_URL (logging to server console)'}
                  </p>
                  <p>
                    <strong className="text-[#1C1917]">Google OAuth 2.0:</strong>{' '}
                    {systemStatus.googleEnabled
                      ? 'Enabled'
                      : 'Pending GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET'}
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Security Audit Log */}
          <section className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917] inline-flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#9A6B2F]" aria-hidden="true" />
              <span>Security &amp; Activity Audit Log</span>
            </h2>
            <div className="divide-y divide-[#E5DFD3] max-h-80 overflow-y-auto">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#1B365D]">
                      {log.action}
                    </span>{' '}
                    <span className="text-[#57534E]">
                      by @{log.actorUsername}
                      {log.details ? ` — ${log.details}` : ''}
                    </span>
                  </div>
                  <span className="text-[#57534E] tabular-nums shrink-0">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
