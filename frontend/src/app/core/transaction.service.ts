import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { API_BASE_URL } from '../config/api.config';

export interface TransactionDto {
  id: string;
  createdAt: string;
  type: string;
  typeLabelAr: string;
  amount: number;
  accountId: string;
  relatedAccountId: string | null;
}

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/accounts/transactions`;

  list(limit = 50) {
    return this.http.get<TransactionDto[]>(this.url, { params: { limit: String(limit) } });
  }
}
