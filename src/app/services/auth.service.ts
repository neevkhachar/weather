import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface AuthUser {
  username: string;
  token: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly STORAGE_KEY = 'weather_auth_token';
  private readonly VALID_USERNAME = 'admin';
  private readonly VALID_PASSWORD = 'password123';

  private loggedInSubject = new BehaviorSubject<boolean>(this.hasValidToken());
  public isLoggedIn$: Observable<boolean> = this.loggedInSubject.asObservable();

  login(username: string, password: string): Observable<boolean> {
    return new Observable<boolean>((observer) => {
      // Simulate async auth delay
      setTimeout(() => {
        if (username === this.VALID_USERNAME && password === this.VALID_PASSWORD) {
          const token = this.generateMockToken(username);
          localStorage.setItem(this.STORAGE_KEY, JSON.stringify({ username, token }));
          this.loggedInSubject.next(true);
          observer.next(true);
        } else {
          observer.next(false);
        }
        observer.complete();
      }, 800);
    });
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.loggedInSubject.next(false);
  }

  isLoggedIn(): boolean {
    return this.hasValidToken();
  }

  getUser(): AuthUser | null {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  getToken(): string | null {
    return this.getUser()?.token || null;
  }

  private hasValidToken(): boolean {
    return !!this.getToken();
  }

  private generateMockToken(username: string): string {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(
      JSON.stringify({ sub: username, iat: Date.now(), exp: Date.now() + 86400000 })
    );
    const signature = btoa('mock-signature');
    return `${header}.${payload}.${signature}`;
  }
}
