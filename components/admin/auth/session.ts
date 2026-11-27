// جلسه ساده سمت مرورگر برای پنل ادمین (فعلاً بدون بک اند)
const ADMIN_SESSION_KEY = 'site-mehdi-admin-auth';

export function startAdminSession(email: string): void {
  sessionStorage.setItem(ADMIN_SESSION_KEY, email);
}

export function endAdminSession(): void {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}

export function isAdminLoggedIn(): boolean {
  return Boolean(sessionStorage.getItem(ADMIN_SESSION_KEY));
}
