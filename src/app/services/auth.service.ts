import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

const STORAGE_KEY = 'saldare_session';

export interface UserSession {
  username: string;
  loginTimestamp: number;
  sessionToken: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  login(username: string, _password: string): Observable<UserSession> {
    const session: UserSession = {
      username,
      loginTimestamp: Date.now(),
      sessionToken: 'dev-token-' + Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    return of(session);
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  isAuthenticated(): boolean {
    return localStorage.getItem(STORAGE_KEY) !== null;
  }

  getToken(): string | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      const session: UserSession = JSON.parse(raw);
      return session.sessionToken;
    } catch {
      return null;
    }
  }

  getSession(): UserSession | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
}
