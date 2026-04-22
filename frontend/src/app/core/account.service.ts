import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { API_BASE_URL } from '../config/api.config';

export interface AccountDto {
  id: string;
  balance: number;
}

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_BASE_URL}/accounts`;

  list() {
    return this.http.get<AccountDto[]>(this.baseUrl);
  }

  open(initialDeposit: number) {
    return this.http.post<AccountDto>(this.baseUrl, { initialDeposit });
  }

  deposit(accountId: string, amount: number) {
    const id = accountId.trim();
    return this.http.post<void>(`${this.baseUrl}/${encodeURIComponent(id)}/deposit`, { amount });
  }

  withdraw(accountId: string, amount: number) {
    const id = accountId.trim();
    return this.http.post<void>(`${this.baseUrl}/${encodeURIComponent(id)}/withdraw`, { amount });
  }

  transfer(fromAccountId: string, toAccountId: string, amount: number) {
    return this.http.post<void>(`${this.baseUrl}/transfer`, {
      fromAccountId,
      toAccountId,
      amount,
    });
  }
}
