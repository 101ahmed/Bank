import { HttpErrorResponse } from '@angular/common/http';

export function getHttpErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'تعذر الاتصال بالخادم. تأكد أن الباك إند يعمل على http://127.0.0.1:8080 وأن المتصفح يصل إليه (جرب فتح الرابط في تبويب جديد).';
    }
    const body = err.error;
    if (body && typeof body === 'object' && 'message' in body) {
      const m = (body as { message?: unknown }).message;
      if (typeof m === 'string' && m.trim()) {
        return m;
      }
    }
    if (typeof body === 'string' && body.trim()) {
      return body;
    }
    if (err.message) {
      return err.message;
    }
  }
  return fallback;
}
