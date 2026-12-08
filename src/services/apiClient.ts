import {
  ActiveSessionInfo,
  AdminAuditLogEntry,
  AdminUserSummary,
  AuthProviderStatus,
  CommunityMember,
  CommunityPost,
  LearningResource,
  ModerationReport,
  PlatformSettings,
  PublicationStatus,
  ReportReason,
  ReportStatus,
  ReportTargetType,
  UserProfile,
  UserRole,
} from '../types/platform';

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Requested-With', 'TruthAndFaithApp');

  const response = await fetch(path, {
    ...options,
    credentials: 'include',
    headers,
  });

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
    errors?: Record<string, string>;
  } & T;

  if (!response.ok) {
    throw new ApiError(
      data.error || `Request failed (${response.status}).`,
      response.status,
      data.errors
    );
  }

  return data;
}

export interface AuthSessionResponse {
  authenticated: boolean;
  sessionId?: string;
  role?: UserRole;
  permissions?: string[];
  user?: UserProfile;
  settings?: PlatformSettings;
  emailDelivery?: {
    delivered: boolean;
    providerConfigured: boolean;
    providerLabel: string;
  };
}

export const apiClient = {
  getAuthProviders(): Promise<AuthProviderStatus> {
    return apiRequest<AuthProviderStatus>('/api/auth/providers');
  },

  getMe(): Promise<AuthSessionResponse> {
    return apiRequest<AuthSessionResponse>('/api/auth/me');
  },

  register(payload: {
    fullName: string;
    username: string;
    email: string;
    country: string;
    password: string;
    confirmPassword: string;
    avatarDataUrl?: string;
    acceptedTerms: boolean;
    acceptedPrivacy: boolean;
  }): Promise<AuthSessionResponse> {
    return apiRequest<AuthSessionResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: {
    identifier: string;
    password: string;
    rememberMe: boolean;
  }): Promise<AuthSessionResponse> {
    return apiRequest<AuthSessionResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  claimInitialAdmin(payload: {
    fullName: string;
    username: string;
    email: string;
    country: string;
    password: string;
    passcode?: string;
  }): Promise<AuthSessionResponse> {
    return apiRequest<AuthSessionResponse>('/api/auth/claim-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  logout(): Promise<{ ok: boolean }> {
    return apiRequest<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  forgotPassword(email: string): Promise<{
    ok: boolean;
    emailProviderConfigured: boolean;
    message: string;
  }> {
    return apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  verifyRecoveryToken(token: string): Promise<{ valid: boolean; error?: string }> {
    return apiRequest(
      `/api/auth/verify-recovery?token=${encodeURIComponent(token)}`
    );
  },

  resetPassword(payload: {
    token: string;
    password: string;
    confirmPassword: string;
  }): Promise<{ ok: boolean; message: string }> {
    return apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  verifyEmail(token: string): Promise<{
    ok: boolean;
    purpose: 'signup' | 'email_change';
    verifiedEmail: string;
    user: UserProfile | null;
  }> {
    return apiRequest('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },

  resendVerification(): Promise<{ ok: boolean; message: string }> {
    return apiRequest('/api/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  updateProfile(profile: Partial<UserProfile>): Promise<{
    ok: boolean;
    user: UserProfile;
    settings: PlatformSettings;
  }> {
    return apiRequest('/api/account/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  },

  saveSettings(settings: PlatformSettings): Promise<{
    ok: boolean;
    settings: PlatformSettings;
  }> {
    return apiRequest('/api/account/settings', {
      method: 'PUT',
      body: JSON.stringify({ settings }),
    });
  },

  completeWelcome(interests: string[]): Promise<{ ok: boolean; user: UserProfile }> {
    return apiRequest('/api/account/complete-welcome', {
      method: 'POST',
      body: JSON.stringify({ interests }),
    });
  },

  uploadAvatar(avatarDataUrl: string): Promise<{
    ok: boolean;
    avatarUrl: string;
    user: UserProfile;
  }> {
    return apiRequest('/api/account/avatar', {
      method: 'POST',
      body: JSON.stringify({ avatarDataUrl }),
    });
  },

  removeAvatar(): Promise<{ ok: boolean; user: UserProfile }> {
    return apiRequest('/api/account/avatar', {
      method: 'DELETE',
    });
  },

  changePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<{ ok: boolean; message: string }> {
    return apiRequest('/api/account/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  requestEmailChange(payload: {
    currentPassword: string;
    newEmail: string;
  }): Promise<{ ok: boolean; user: UserProfile; message: string }> {
    return apiRequest('/api/account/change-email', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getSessions(): Promise<{ sessions: ActiveSessionInfo[] }> {
    return apiRequest('/api/account/sessions');
  },

  revokeSession(sessionId: string): Promise<{ ok: boolean }> {
    return apiRequest(`/api/account/sessions/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    });
  },

  revokeOtherSessions(): Promise<{ ok: boolean; revokedCount: number }> {
    return apiRequest('/api/account/sessions/revoke-others', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  exportAccountData(): Promise<Record<string, unknown>> {
    return apiRequest('/api/account/export');
  },

  requestDeletion(payload: {
    currentPassword: string;
    confirmationPhrase: string;
    reason: string;
  }): Promise<{ ok: boolean; user: UserProfile; message: string }> {
    return apiRequest('/api/account/request-deletion', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  cancelDeletion(): Promise<{ ok: boolean; user: UserProfile }> {
    return apiRequest('/api/account/cancel-deletion', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  // Content & Workspace Endpoints
  getPublicOverview(): Promise<{
    articles: LearningResource[];
    categories: string[];
  }> {
    return apiRequest('/api/public/overview');
  },

  getWorkspaceArticles(): Promise<{
    articles: LearningResource[];
    categories: string[];
  }> {
    return apiRequest('/api/workspace/articles');
  },

  saveArticle(article: LearningResource): Promise<{
    ok: boolean;
    article: LearningResource;
  }> {
    return apiRequest('/api/workspace/articles', {
      method: 'POST',
      body: JSON.stringify(article),
    });
  },

  reviewArticle(
    articleId: string,
    status: Extract<PublicationStatus, 'Published' | 'Needs Revision' | 'Rejected'>,
    reviewNotes?: string
  ): Promise<{ ok: boolean; article: LearningResource }> {
    return apiRequest(
      `/api/workspace/articles/${encodeURIComponent(articleId)}/review`,
      {
        method: 'POST',
        body: JSON.stringify({ status, reviewNotes }),
      }
    );
  },

  addArticleComment(articleId: string, body: string): Promise<{
    ok: boolean;
    article: LearningResource;
  }> {
    return apiRequest(
      `/api/workspace/articles/${encodeURIComponent(articleId)}/comments`,
      {
        method: 'POST',
        body: JSON.stringify({ body }),
      }
    );
  },

  addCategory(name: string): Promise<{ ok: boolean; categories: string[] }> {
    return apiRequest('/api/workspace/categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  },

  getCommunityWorkspace(): Promise<{
    posts: CommunityPost[];
    registeredMembers: CommunityMember[];
    reports: ModerationReport[];
  }> {
    return apiRequest('/api/workspace/community');
  },

  saveCommunityPost(post: Record<string, unknown>): Promise<{
    ok: boolean;
    post: CommunityPost;
  }> {
    return apiRequest('/api/workspace/community/posts', {
      method: 'POST',
      body: JSON.stringify(post),
    });
  },

  deleteCommunityPost(postId: string): Promise<{ ok: boolean }> {
    return apiRequest(
      `/api/workspace/community/posts/${encodeURIComponent(postId)}`,
      { method: 'DELETE' }
    );
  },

  addCommunityComment(
    postId: string,
    body: string,
    parentCommentId?: string
  ): Promise<{ ok: boolean; post: CommunityPost }> {
    return apiRequest(
      `/api/workspace/community/posts/${encodeURIComponent(postId)}/comments`,
      {
        method: 'POST',
        body: JSON.stringify({ body, parentCommentId }),
      }
    );
  },

  submitReport(payload: {
    targetType: ReportTargetType;
    targetId: string;
    targetTitleOrSnippet: string;
    targetAuthorName: string;
    reason: ReportReason;
    details: string;
  }): Promise<{ ok: boolean; report: ModerationReport }> {
    return apiRequest('/api/workspace/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  resolveReport(
    reportId: string,
    payload: {
      status: ReportStatus;
      moderatorNote: string;
      removeContent: boolean;
    }
  ): Promise<{ ok: boolean; report: ModerationReport }> {
    return apiRequest(
      `/api/workspace/reports/${encodeURIComponent(reportId)}/resolve`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  // Administrator Endpoints
  getAdminOverview(): Promise<{
    users: AdminUserSummary[];
    roles: Array<{ id: UserRole; name: string; description: string; rank: number }>;
    auditLogs: AdminAuditLogEntry[];
    stats: {
      totalUsers: number;
      verifiedUsers: number;
      deletionRequests: number;
      openReports: number;
      pendingArticles: number;
    };
    systemStatus: {
      appliedMigrations: string[];
      emailProviderConfigured: boolean;
      googleEnabled: boolean;
      httpsDetected: boolean;
    };
  }> {
    return apiRequest('/api/admin/overview');
  },

  updateUserRole(userId: string, roleId: UserRole): Promise<{ ok: boolean }> {
    return apiRequest(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ roleId }),
    });
  },

  updateUserStatus(
    userId: string,
    status: 'active' | 'suspended'
  ): Promise<{ ok: boolean }> {
    return apiRequest(`/api/admin/users/${encodeURIComponent(userId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  deleteUserAccount(userId: string): Promise<{ ok: boolean }> {
    return apiRequest(`/api/admin/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    });
  },

  deleteCategory(name: string): Promise<{ ok: boolean; categories: string[] }> {
    return apiRequest(`/api/admin/categories/${encodeURIComponent(name)}`, {
      method: 'DELETE',
    });
  },
};
