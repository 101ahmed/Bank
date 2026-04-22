import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, Observable, of, tap } from 'rxjs';

import { AccountDto, AccountService } from '../core/account.service';
import { AuthService } from '../core/auth.service';
import { getHttpErrorMessage } from '../core/http-error.util';
import { TransactionDto, TransactionService } from '../core/transaction.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-shell">
      <header class="topbar">
        <div class="brand-block">
          <div class="logo-mark" aria-hidden="true">BQ</div>
          <div>
            <div class="eyebrow">لوحة التحكم البنكية</div>
            <h1>مرحباً {{ auth.auth()?.fullName }}</h1>
            <p>إدارة الحسابات، السجل، والعمليات اليومية من مكان واحد.</p>
          </div>
        </div>

        <div class="topbar-actions">
          <button class="ghost" type="button" (click)="refresh()" [disabled]="loading()">تحديث الكل</button>
          <button class="danger" type="button" (click)="auth.logout()">تسجيل الخروج</button>
        </div>
      </header>

      <section class="stats-grid">
        <article class="stat-card">
          <span>عدد الحسابات</span>
          <strong>{{ accounts().length }}</strong>
        </article>
        <article class="stat-card">
          <span>إجمالي الأرصدة</span>
          <strong>{{ totalBalance() | number:'1.2-2' }}</strong>
        </article>
        <article class="stat-card">
          <span>أعلى رصيد</span>
          <strong>{{ highestBalance() | number:'1.2-2' }}</strong>
        </article>
      </section>

      <section class="content-grid">
        <div class="panel accounts-panel">
          <div class="panel-head">
            <div>
              <h2>الحسابات</h2>
              <p>كل حساب يعرض رقم الحساب والرصيد الحالي.</p>
            </div>
            <button type="button" class="primary small" (click)="refresh()" [disabled]="loading()">إعادة تحميل</button>
          </div>

          <div class="accounts-body">
            <p class="loading-hint" *ngIf="loading()">جاري تحميل الحسابات…</p>

            <div class="account-list" *ngIf="!loading() && accounts().length">
              <article class="account-card" *ngFor="let account of accounts()">
                <div>
                  <span class="label">رقم الحساب</span>
                  <div class="account-id">{{ account.id }}</div>
                  <button type="button" class="linkish" (click)="copyText(account.id)">نسخ الرقم</button>
                </div>
                <div class="balance-wrap">
                  <span class="label">الرصيد الحالي</span>
                  <strong>{{ account.balance | number:'1.2-2' }}</strong>
                </div>
              </article>
            </div>

            <div class="empty-state" *ngIf="!loading() && !accounts().length">
              <strong>لا توجد حسابات بعد</strong>
              <ol class="steps">
                <li>انتقل إلى قسم <strong>«فتح حساب جديد»</strong> على اليمين.</li>
                <li>أدخل <strong>الإيداع الافتتاحي</strong> (يمكن 0) ثم اضغط <strong>فتح الحساب</strong>.</li>
                <li>بعد الظهور هنا، يمكنك الإيداع أو السحب أو التحويل.</li>
              </ol>
              <button type="button" class="primary small" (click)="scrollToOpenAccount()">الانتقال لفتح حساب</button>
            </div>
          </div>
        </div>

        <div class="panel operations-panel" id="open-account-section">
          <div class="panel-head">
            <div>
              <h2>العمليات</h2>
              <p>نماذج سريعة لتنفيذ العمليات الأكثر استخداماً.</p>
            </div>
          </div>

          <div class="forms-grid">
            <form class="operation-card" (ngSubmit)="openAccount()">
              <h3>فتح حساب جديد</h3>
              <label>
                <span>الإيداع الافتتاحي</span>
                <input [(ngModel)]="openAmount" name="openAmount" type="number" min="0" step="0.01" />
              </label>
              <button class="primary" type="submit" [disabled]="busy()">فتح الحساب</button>
            </form>

            <form class="operation-card" (ngSubmit)="deposit()">
              <h3>إيداع</h3>
              <label *ngIf="accounts().length">
                <span>اختر الحساب</span>
                <select [(ngModel)]="depositAccountId" name="depositSelect">
                  <option value="">— اختر —</option>
                  <option *ngFor="let a of accounts()" [value]="a.id">{{ shortId(a.id) }} — {{ a.balance | number:'1.2-2' }}</option>
                </select>
              </label>
              <label>
                <span>أو أدخل الرقم يدوياً</span>
                <input [(ngModel)]="depositAccountId" name="depositAccountId" />
              </label>
              <label>
                <span>المبلغ</span>
                <input [(ngModel)]="depositAmount" name="depositAmount" type="number" min="0" step="0.01" />
              </label>
              <button class="primary" type="submit" [disabled]="busy()">تنفيذ الإيداع</button>
            </form>

            <form class="operation-card" (ngSubmit)="withdraw()">
              <h3>سحب</h3>
              <label *ngIf="accounts().length">
                <span>اختر الحساب</span>
                <select [(ngModel)]="withdrawAccountId" name="withdrawSelect">
                  <option value="">— اختر —</option>
                  <option *ngFor="let a of accounts()" [value]="a.id">{{ shortId(a.id) }} — {{ a.balance | number:'1.2-2' }}</option>
                </select>
              </label>
              <label>
                <span>أو أدخل الرقم يدوياً</span>
                <input [(ngModel)]="withdrawAccountId" name="withdrawAccountId" />
              </label>
              <label>
                <span>المبلغ</span>
                <input [(ngModel)]="withdrawAmount" name="withdrawAmount" type="number" min="0" step="0.01" />
              </label>
              <button class="primary" type="submit" [disabled]="busy()">تنفيذ السحب</button>
            </form>

            <form class="operation-card" (ngSubmit)="transfer()">
              <h3>تحويل</h3>
              <label *ngIf="accounts().length">
                <span>من حساب (اختياري)</span>
                <select [(ngModel)]="transferFromId" name="transferFromSelect">
                  <option value="">— اختر —</option>
                  <option *ngFor="let a of accounts()" [value]="a.id">{{ shortId(a.id) }}</option>
                </select>
              </label>
              <label>
                <span>من حساب (يدوي)</span>
                <input [(ngModel)]="transferFromId" name="transferFromId" />
              </label>
              <label>
                <span>إلى حساب</span>
                <input [(ngModel)]="transferToId" name="transferToId" />
              </label>
              <label>
                <span>المبلغ</span>
                <input [(ngModel)]="transferAmount" name="transferAmount" type="number" min="0" step="0.01" />
              </label>
              <button class="primary" type="submit" [disabled]="busy()">تنفيذ التحويل</button>
            </form>
          </div>
        </div>
      </section>

      <section class="panel ledger-panel">
        <div class="panel-head">
          <div>
            <h2>سجل العمليات</h2>
            <p>يُسجّل هنا كل عملية: فتح حساب، إيداع، سحب، وتحويل (حسب ما ينفّذ على الخادم).</p>
          </div>
          <button type="button" class="ghost small" (click)="reloadLedger()" [disabled]="txLoading()">
            {{ txLoading() ? '…' : 'تحديث السجل فقط' }}
          </button>
        </div>

        <p class="ledger-error" *ngIf="txError()">{{ txError() }}</p>

        <div class="table-wrap" *ngIf="!txError() && transactions().length">
          <table>
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>النوع</th>
                <th>المبلغ</th>
                <th>الحساب</th>
                <th>مرتبط</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of transactions()">
                <td>{{ formatTxDate(t.createdAt) }}</td>
                <td><span class="tx-pill">{{ t.typeLabelAr }}</span></td>
                <td>{{ t.amount | number:'1.2-2' }}</td>
                <td class="mono">{{ shortId(t.accountId) }}</td>
                <td class="mono">{{ t.relatedAccountId ? shortId(t.relatedAccountId) : '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="empty-state ledger-empty" *ngIf="!txError() && !transactions().length && !txLoading()">
          <ng-container *ngIf="accounts().length; else ledgerNoAccountsYet">
            <strong>لا توجد عمليات في السجل بعد</strong>
            <p>
              لديك حساب/حسابات لكن لم يُسجّل شيء بعد، أو لم يُحمّل السجل من الخادم. نفّذ إيداعاً أو سحباً أو تحويلاً
              من «العمليات» ثم اضغط <strong>تحديث الكل</strong> أو <strong>تحديث السجل فقط</strong>.
            </p>
            <p class="hint">عملية <strong>فتح حساب</strong> تُسجَّل أيضاً كسطر «فتح حساب» إذا كان الخادم يدعم السجل.</p>
          </ng-container>
          <ng-template #ledgerNoAccountsYet>
            <strong>لا يوجد سجل بعد</strong>
            <p>بعد <strong>فتح أول حساب</strong> أو تنفيذ أي عملية مالية، يظهر السجل هنا.</p>
          </ng-template>
        </div>

        <p class="loading-hint" *ngIf="txLoading() && !transactions().length">جاري تحميل السجل…</p>
      </section>

      <div class="feedback success" *ngIf="success()">{{ success() }}</div>
      <div class="feedback error" *ngIf="error()">{{ error() }}</div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
      }
      .dashboard-shell {
        max-width: 1280px;
        margin: 0 auto;
        padding: 2rem 1.25rem 3rem;
      }
      .topbar {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: end;
        margin-bottom: 1.5rem;
      }
      .brand-block {
        display: flex;
        gap: 1rem;
        align-items: center;
      }
      .logo-mark {
        width: 3.25rem;
        height: 3.25rem;
        border-radius: 18px;
        display: grid;
        place-items: center;
        font-weight: 800;
        color: #fff;
        background: linear-gradient(145deg, var(--primary), var(--accent));
        box-shadow: 0 12px 30px rgba(15, 94, 247, 0.25);
        flex-shrink: 0;
      }
      .eyebrow {
        display: inline-block;
        margin-bottom: 0.5rem;
        color: var(--primary);
        font-weight: 800;
      }
      h1,
      h2,
      h3,
      p {
        margin: 0;
      }
      .topbar p,
      .panel-head p {
        color: var(--muted);
        margin-top: 0.35rem;
      }
      .topbar-actions {
        display: flex;
        gap: 0.75rem;
        flex-wrap: wrap;
      }
      .stats-grid,
      .content-grid,
      .forms-grid {
        display: grid;
        gap: 1rem;
      }
      .stats-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        margin-bottom: 1rem;
      }
      .content-grid {
        grid-template-columns: 1.05fr 1fr;
        align-items: start;
      }
      .ledger-panel {
        margin-top: 1rem;
        padding: 1.25rem;
      }
      .table-wrap {
        overflow-x: auto;
        border-radius: 16px;
        border: 1px solid var(--border);
      }
      table {
        width: 100%;
        border-collapse: collapse;
        min-width: 640px;
      }
      th,
      td {
        padding: 0.75rem 1rem;
        text-align: right;
        border-bottom: 1px solid var(--border);
        font-size: 0.95rem;
      }
      th {
        background: var(--surface-2);
        color: var(--muted);
        font-weight: 700;
      }
      tr:last-child td {
        border-bottom: 0;
      }
      .mono {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 0.85rem;
      }
      .tx-pill {
        display: inline-block;
        padding: 0.25rem 0.6rem;
        border-radius: 999px;
        background: rgba(15, 94, 247, 0.1);
        color: var(--primary-2);
        font-size: 0.85rem;
        font-weight: 600;
      }
      .linkish {
        margin-top: 0.35rem;
        padding: 0;
        border: 0;
        background: none;
        color: var(--primary);
        font-weight: 600;
        font-size: 0.85rem;
        text-decoration: underline;
      }
      select {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 0.85rem 0.9rem;
        background: #fff;
      }
      .forms-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .panel,
      .stat-card,
      .operation-card,
      .account-card,
      .empty-state {
        background: rgba(255, 255, 255, 0.95);
        border: 1px solid var(--border);
        box-shadow: var(--shadow);
        border-radius: 24px;
      }
      .panel,
      .stat-card,
      .empty-state {
        padding: 1.25rem;
      }
      .panel-head {
        display: flex;
        justify-content: space-between;
        align-items: start;
        gap: 1rem;
        margin-bottom: 1rem;
      }
      .stat-card span,
      .label {
        color: var(--muted);
        font-size: 0.92rem;
      }
      .stat-card strong {
        display: block;
        margin-top: 0.7rem;
        font-size: clamp(1.6rem, 2vw, 2.3rem);
      }
      .account-list {
        display: grid;
        gap: 0.85rem;
      }
      .account-card {
        padding: 1rem 1.1rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
      }
      .account-id {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 0.9rem;
        margin-top: 0.35rem;
        word-break: break-all;
      }
      .balance-wrap {
        text-align: left;
      }
      .balance-wrap strong {
        display: block;
        margin-top: 0.35rem;
        font-size: 1.4rem;
      }
      .operation-card {
        padding: 1rem;
        display: grid;
        gap: 0.85rem;
      }
      form label {
        display: grid;
        gap: 0.4rem;
        font-weight: 600;
      }
      input {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 0.85rem 0.9rem;
        outline: none;
        background: #fff;
      }
      input:focus {
        border-color: var(--primary);
        box-shadow: 0 0 0 4px rgba(15, 94, 247, 0.12);
      }
      button {
        border: 0;
        border-radius: 14px;
        padding: 0.85rem 1rem;
        font-weight: 700;
      }
      button.primary {
        background: linear-gradient(135deg, var(--primary), var(--primary-2));
        color: #fff;
      }
      button.small {
        padding-inline: 1rem;
      }
      button.ghost {
        background: #fff;
        border: 1px solid var(--border);
        color: var(--text);
      }
      button.danger {
        background: rgba(209, 67, 67, 0.12);
        color: var(--danger);
      }
      .accounts-body {
        min-height: 4rem;
      }
      .loading-hint {
        margin: 0;
        padding: 1rem;
        color: var(--muted);
        text-align: center;
      }
      .empty-state {
        text-align: right;
        padding: 0.5rem 0 0;
      }
      .empty-state .steps {
        margin: 1rem 0 1.25rem;
        padding-right: 1.25rem;
        color: var(--muted);
        line-height: 1.7;
      }
      .empty-state .steps li {
        margin-bottom: 0.35rem;
      }
      .feedback {
        margin-top: 1rem;
        padding: 1rem 1.1rem;
        border-radius: 18px;
      }
      .success {
        background: rgba(21, 155, 100, 0.12);
        color: var(--success);
      }
      .error {
        background: rgba(209, 67, 67, 0.12);
        color: var(--danger);
      }
      .ledger-error {
        margin: 0 0 1rem;
        padding: 0.9rem 1rem;
        border-radius: 14px;
        background: rgba(209, 67, 67, 0.1);
        color: var(--danger);
        font-size: 0.95rem;
      }
      .ledger-empty .hint {
        margin-top: 0.75rem;
        font-size: 0.9rem;
        color: var(--muted);
      }
      @media (max-width: 1080px) {
        .content-grid,
        .forms-grid,
        .stats-grid {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 720px) {
        .topbar,
        .account-card,
        .panel-head {
          flex-direction: column;
          align-items: stretch;
        }
        .balance-wrap {
          text-align: right;
        }
      }
    `,
  ],
})
export class DashboardComponent {
  readonly auth = inject(AuthService);
  private readonly accountsApi = inject(AccountService);
  private readonly txApi = inject(TransactionService);

  readonly accounts = signal<AccountDto[]>([]);
  readonly transactions = signal<TransactionDto[]>([]);
  readonly loading = signal(false);
  readonly txLoading = signal(false);
  readonly txError = signal('');
  readonly busy = signal(false);
  readonly success = signal('');
  readonly error = signal('');

  openAmount = 0;
  depositAccountId = '';
  depositAmount: number | null = null;
  withdrawAccountId = '';
  withdrawAmount: number | null = null;
  transferFromId = '';
  transferToId = '';
  transferAmount: number | null = null;

  readonly totalBalance = computed(() =>
    this.accounts().reduce((sum, account) => sum + Number(account.balance ?? 0), 0),
  );

  readonly highestBalance = computed(() =>
    this.accounts().reduce((max, account) => Math.max(max, Number(account.balance ?? 0)), 0),
  );

  constructor() {
    this.refresh();
  }

  refresh() {
    this.loading.set(true);
    this.txLoading.set(true);
    this.error.set('');
    this.txError.set('');
    forkJoin({
      accounts: this.accountsApi.list(),
      txs: this.txApi
        .list(50)
        .pipe(
          tap(() => this.txError.set('')),
          catchError((err: unknown) => {
            this.txError.set(getHttpErrorMessage(err, 'تعذر تحميل سجل العمليات.'));
            return of([] as TransactionDto[]);
          }),
        ),
    }).subscribe({
      next: ({ accounts, txs }) => {
        this.accounts.set(accounts);
        this.transactions.set(txs);
        this.loading.set(false);
        this.txLoading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.txLoading.set(false);
        this.error.set(getHttpErrorMessage(err, 'تعذر تحميل الحسابات.'));
      },
    });
  }

  reloadLedger(): void {
    this.txLoading.set(true);
    this.txError.set('');
    this.txApi.list(50).subscribe({
      next: (txs) => {
        this.transactions.set(txs);
        this.txLoading.set(false);
      },
      error: (err: unknown) => {
        this.txError.set(getHttpErrorMessage(err, 'تعذر تحميل سجل العمليات.'));
        this.txLoading.set(false);
      },
    });
  }

  scrollToOpenAccount(): void {
    const el = document.getElementById('open-account-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  shortId(id: string): string {
    if (!id || id.length <= 14) {
      return id;
    }
    return `${id.slice(0, 4)}…${id.slice(-4)}`;
  }

  formatTxDate(iso: string): string {
    try {
      return new Date(iso).toLocaleString('ar-SA', { dateStyle: 'medium', timeStyle: 'short' });
    } catch {
      return iso;
    }
  }

  copyText(text: string): void {
    void navigator.clipboard.writeText(text).then(() => {
      this.success.set('تم نسخ رقم الحساب.');
      setTimeout(() => this.success.set(''), 2500);
    });
  }

  openAccount() {
    this.runAction(this.accountsApi.open(Number(this.openAmount || 0)), 'تم فتح الحساب بنجاح.');
  }

  deposit() {
    const accountId = this.depositAccountId.trim();
    const amount = Number(this.depositAmount ?? 0);
    if (!accountId) {
      this.error.set('اختر حساباً من القائمة أو اكتب رقم الحساب كاملاً.');
      return;
    }
    if (!amount || amount <= 0) {
      this.error.set('أدخل مبلغ الإيداع (أكبر من صفر).');
      return;
    }
    this.runAction(this.accountsApi.deposit(accountId, amount), 'تم تنفيذ الإيداع بنجاح.');
  }

  withdraw() {
    const accountId = this.withdrawAccountId.trim();
    const amount = Number(this.withdrawAmount ?? 0);
    if (!accountId) {
      this.error.set('اختر حساباً من القائمة أو اكتب رقم الحساب كاملاً.');
      return;
    }
    if (!amount || amount <= 0) {
      this.error.set('أدخل مبلغ السحب (أكبر من صفر).');
      return;
    }
    this.runAction(this.accountsApi.withdraw(accountId, amount), 'تم تنفيذ السحب بنجاح.');
  }

  transfer() {
    const from = this.transferFromId.trim();
    const to = this.transferToId.trim();
    const amount = Number(this.transferAmount ?? 0);
    if (!from) {
      this.error.set('حدد حساب الإرسال (قائمة أو حقل يدوي).');
      return;
    }
    if (!to) {
      this.error.set('أدخل رقم حساب المستلم.');
      return;
    }
    if (!amount || amount <= 0) {
      this.error.set('أدخل مبلغ التحويل (أكبر من صفر).');
      return;
    }
    this.runAction(this.accountsApi.transfer(from, to, amount), 'تم تنفيذ التحويل بنجاح.');
  }

  private runAction(request: Observable<unknown>, successMessage: string) {
    this.busy.set(true);
    this.success.set('');
    this.error.set('');

    request.subscribe({
      next: () => {
        this.busy.set(false);
        this.success.set(successMessage);
        this.refresh();
      },
      error: (err: unknown) => {
        this.busy.set(false);
        this.error.set(getHttpErrorMessage(err, 'فشلت العملية المطلوبة.'));
      },
    });
  }
}
