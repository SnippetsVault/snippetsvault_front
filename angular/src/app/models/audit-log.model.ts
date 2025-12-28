export interface AuditLog {
  id: string;
  type: 'user' | 'admin';
  action: 'create' | 'update' | 'delete' | 'archive' | 'restore' | 'login' | 'logout' | 'register' | '2fa_enable' | '2fa_disable' | '2fa_enable_request' | '2fa_disable_request' | '2fa_resend' | '2fa_backup_renew' | 'password_change' | 'password_reset' | 'password_reset_request' | 'password_create' | 'password_create_request' | 'email_change' | 'email_change_request' | 'email_confirm' | 'name_change' | 'language_change';
  scope: 'personal' | 'team';
  resourceType: 'item' | 'vault' | 'team' | 'auth' | 'account';
  resourceId: string;
  resourceName: string | null;
  teamId: string | null;
  teamName: string | null;
  vaultId: string | null;
  actorId: string;
  actorEmail: string | null;
  actorName: string | null;
  createdAt: string;
}
