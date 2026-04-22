import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../core/auth.service';
import { getHttpErrorMessage } from '../core/http-error.util';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-shell">
      <section class="hero-card">
        <div class="badge">الخدمات المصرفية الرقمية</div>
        <h1>الدخول إلى حسابك البنكي</h1>
        <p>
          منصة بسيطة لإدارة الحسابات، الإيداع، السحب، والتحويل من مكان واحد مع واجهة عربية
          واضحة وسريعة.
        </p>
        <ul>
          <li>متابعة أرصدتك فوراً</li>
          <li>تنفيذ عملياتك من لوحة موحدة</li>
          <li>جلسة دخول محفوظة على جهازك</li>
        </ul>
      </section>

      <section class="form-card">
        <h2>تسجيل الدخول</h2>
        <p class="muted">أدخل اسمك الكامل والرقم السري للمتابعة.</p>

        <form (ngSubmit)="submit()">
          <label>
            <span>الاسم الكامل</span>
            <input [(ngModel)]="fullName" name="fullName" placeholder="مثال: Ahmed Ali" required />
          </label>

          <label>
            <span>الرقم السري PIN</span>
            <input [(ngModel)]="pin" name="pin" type="password" placeholder="••••" required />
          </label>

          <button type="submit" [disabled]="loading() || !fullName.trim() || !pin.trim()">
            {{ loading() ? 'جارٍ تسجيل الدخول...' : 'دخول' }}
          </button>
        </form>

        <p class="feedback error" *ngIf="error()">{{ error() }}</p>
        <p class="switch">ليس لديك حساب؟ <a routerLink="/register">إنشاء حساب جديد</a></p>
      </section>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
      }
      .auth-shell {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 1.1fr 0.9fr;
        gap: 2rem;
        align-items: center;
        padding: 3rem clamp(1.25rem, 3vw, 3rem);
      }
      .hero-card,
      .form-card {
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(12px);
        border: 1px solid var(--border);
        border-radius: 28px;
        box-shadow: var(--shadow);
      }
      .hero-card {
        padding: clamp(2rem, 4vw, 4rem);
      }
      .form-card {
        padding: 2rem;
      }
      .badge {
        display: inline-flex;
        padding: 0.5rem 0.9rem;
        border-radius: 999px;
        background: var(--surface-2);
        color: var(--primary-2);
        font-size: 0.9rem;
        font-weight: 700;
        margin-bottom: 1rem;
      }
      h1,
      h2 {
        margin: 0 0 0.75rem;
      }
      h1 {
        font-size: clamp(2rem, 4vw, 3.6rem);
        line-height: 1.1;
      }
      p,
      li,
      .muted,
      .switch {
        color: var(--muted);
      }
      ul {
        margin: 1.5rem 0 0;
        padding: 0 1.1rem 0 0;
        display: grid;
        gap: 0.75rem;
      }
      form {
        display: grid;
        gap: 1rem;
        margin-top: 1.5rem;
      }
      label {
        display: grid;
        gap: 0.45rem;
        font-weight: 600;
      }
      input {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 0.95rem 1rem;
        background: #fff;
        outline: none;
        transition: border-color 0.2s, box-shadow 0.2s;
      }
      input:focus {
        border-color: var(--primary);
        box-shadow: 0 0 0 4px rgba(15, 94, 247, 0.12);
      }
      button {
        border: 0;
        border-radius: 16px;
        padding: 1rem;
        background: linear-gradient(135deg, var(--primary), var(--primary-2));
        color: white;
        font-weight: 700;
      }
      .feedback {
        margin: 1rem 0 0;
        padding: 0.9rem 1rem;
        border-radius: 14px;
      }
      .error {
        background: rgba(209, 67, 67, 0.1);
        color: var(--danger);
      }
      .switch {
        margin: 1.25rem 0 0;
      }
      @media (max-width: 900px) {
        .auth-shell {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  fullName = '';
  pin = '';
  readonly loading = signal(false);
  readonly error = signal('');
  readonly canSubmit = computed(() => !!this.fullName.trim() && !!this.pin.trim() && !this.loading());

  submit() {
    if (!this.canSubmit()) {
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.fullName.trim(), this.pin.trim()).subscribe({
      next: (response) => {
        this.auth.persist(response);
        this.loading.set(false);
        void this.router.navigateByUrl('/dashboard');
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(getHttpErrorMessage(err, 'تعذر تسجيل الدخول حالياً.'));
      },
    });
  }
}
