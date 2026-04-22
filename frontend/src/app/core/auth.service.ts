import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { API_BASE_URL } from '../config/api.config';
import { AUTH_STORAGE_KEY } from './token-storage';

export interface AuthResponse {
  token: string;
  customerId: string;
  fullName: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = API_BASE_URL;
  private readonly state = signal<AuthResponse | null>(this.readStored());

  readonly auth = computed(() => this.state());
  readonly isLoggedIn = computed(() => !!this.state()?.token);

  token(): string | null {
    return this.state()?.token ?? null;
  }

  register(fullName: string, pin: string) {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/register`, { fullName, pin });
  }

  login(fullName: string, pin: string) {
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/login`, { fullName, pin });
  }

  persist(response: AuthResponse) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(response));
    this.state.set(response);
  }

  logout() {
    const token = this.token();
    if (!token) {
      this.clearSession();
      return;
    }

    this.http
      .post(`${this.baseUrl}/auth/logout`, {}, { headers: { Authorization: `Bearer ${token}` } })
      .subscribe({
        next: () => this.clearSession(),
        error: () => this.clearSession(),
      });
  }

  private clearSession() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    this.state.set(null);
    void this.router.navigateByUrl('/login');
  }

  private readStored(): AuthResponse | null {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthResponse) : null;
    } catch {
      return null;
    }
  }
}
