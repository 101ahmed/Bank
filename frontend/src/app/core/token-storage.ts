/**
 * قراءة الرمز من localStorage بدون HttpClient — يُفكّك التبعية الدائرية
 * بين AuthService و HttpClient/interceptor.
 */
export const AUTH_STORAGE_KEY = 'bank_auth';

export function readBearerTokenFromStorage(): string | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token?: string };
    return parsed.token ?? null;
  } catch {
    return null;
  }
}
