import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return false for isLoggedIn when no token exists', () => {
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('should login successfully with valid credentials', (done) => {
    service.login('admin', 'password123').subscribe({
      next: (result) => {
        expect(result).toBeTrue();
        expect(service.isLoggedIn()).toBeTrue();
        expect(service.getToken()).toBeTruthy();
        done();
      },
    });
  });

  it('should fail login with invalid credentials', (done) => {
    service.login('wrong', 'wrong').subscribe({
      next: (result) => {
        expect(result).toBeFalse();
        expect(service.isLoggedIn()).toBeFalse();
        done();
      },
    });
  });

  it('should clear token on logout', (done) => {
    service.login('admin', 'password123').subscribe({
      next: () => {
        expect(service.isLoggedIn()).toBeTrue();
        service.logout();
        expect(service.isLoggedIn()).toBeFalse();
        expect(service.getToken()).toBeNull();
        done();
      },
    });
  });

  it('should emit correct isLoggedIn$ values', (done) => {
    const values: boolean[] = [];
    const subscription = service.isLoggedIn$.subscribe((v) => values.push(v));

    service.login('admin', 'password123').subscribe({
      next: () => {
        service.logout();
        // Initial false, then true after login, then false after logout
        expect(values).toContain(false);
        expect(values).toContain(true);
        subscription.unsubscribe();
        done();
      },
    });
  });

  it('should return user info after login', (done) => {
    service.login('admin', 'password123').subscribe({
      next: () => {
        const user = service.getUser();
        expect(user).toBeTruthy();
        expect(user?.username).toBe('admin');
        expect(user?.token).toBeTruthy();
        done();
      },
    });
  });

  it('should return null user when not logged in', () => {
    expect(service.getUser()).toBeNull();
  });
});
