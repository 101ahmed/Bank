import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../core/auth.service';
import { getHttpErrorMessage } from '../core/http-error.util';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-shell">
      <section class="hero-card">
        <div class="badge">فتح حساب جديد</div>
        <h1>ابدأ حسابك البنكي خلال دقائق</h1>
        <p>
          أنشئ ملف العميل ثم انتقل مباشرة إلى لوحة التحكم لفتح أول حساب مصرفي وإدارة عملياتك.
        </p>
        <div class="steps">
          <article>
            <strong>1</strong>
            <span>أدخل الاسم الكامل</span>
          </article>
          <article>
            <strong>2</strong>
            <span>حدد رقم PIN سهل التذكر</span>
          </article>
          <article>
            <strong>3</strong>
            <span>ادخل إلى لوحة التحكم وابدأ العمل</span>
          </article>
        </div>
      </section>

      <section class="form-card">
        <h2>تسجيل عميل جديد</h2>
        <p class="muted">سيتم إنشاء جلسة دخول مباشرة بعد نجاح التسجيل.</p>

        <form (ngSubmit)="submit()">
          <label>
            <span>الاسم الكامل</span>
            <input [(ngModel)]="fullName" name="fullName" placeholder="Ahmed Ali" required />
          </label>

          <label>
            <span>رقم PIN</span>
            <input [(ngModel)]="pin" name="pin" type="password" minlength="4" placeholder="4 أرقام أو أكثر" required />
          </label>

          <button type="submit" [disabled]="loading() || !fullName.trim() || !pin.trim()">
            {{ loading() ? 'جارٍ إنشاء الحساب...' : 'إنشاء الحساب' }}
          </button>
        </form>

        <p class="feedback error" *ngIf="error()">{{ error() }}</p>
        <p class="switch">لديك حساب بالفعل؟ <a routerLink="/login">العودة لتسجيل الدخول</a></p>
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
        grid-template-columns: 1.05fr 0.95fr;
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
        background: rgba(20, 184, 166, 0.12);
        color: #08756a;
        font-size: 0.9rem;
        font-weight: 700;
        margin-bottom: 1rem;
      }
      h1,
      h2 {
        margin: 0 0 0.75rem;
      }
      h1 {
        font-size: clamp(2rem, 4vw, 3.5rem);
        line-height: 1.1;
      }
      .muted,
      .switch,
      p {
        color: var(--muted);
      }
      .steps {
        display: grid;
        gap: 0.9rem;
        margin-top: 1.75rem;
      }
      .steps article {
        display: flex;
        align-items: center;
        gap: 0.9rem;
        padding: 1rem 1.1rem;
        border-radius: 18px;
        background: var(--surface-2);
      }
      .steps strong {
        width: 2rem;
        height: 2rem;
        display: inline-grid;
        place-items: center;
        border-radius: 50%;
        color: #fff;
        background: linear-gradient(135deg, var(--accent), #0f766e);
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
        outline: none;
      }
      input:focus {
        border-color: var(--primary);
        box-shadow: 0 0 0 4px rgba(15, 94, 247, 0.12);
      }
      button {
        border: 0;
        border-radius: 16px;
        padding: 1rem;
        background: linear-gradient(135deg, var(--accent), #0f766e);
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
export class RegisterComponent {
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
    this.auth.register(this.fullName.trim(), this.pin.trim()).subscribe({
      next: (response) => {
        this.auth.persist(response);
        this.loading.set(false);
        void this.router.navigateByUrl('/dashboard');
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(getHttpErrorMessage(err, 'تعذر إنشاء الحساب حالياً.'));
      },
    });
  }
}
