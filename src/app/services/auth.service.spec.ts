import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should store session on login', () => {
    service.login('admin', 'pass').subscribe((session) => {
      expect(session.username).toBe('admin');
      expect(session.sessionToken).toContain('dev-token-');
      expect(session.loginTimestamp).toBeGreaterThan(0);
    });
  });

  it('should return true for isAuthenticated after login', () => {
    expect(service.isAuthenticated()).toBeFalsy();
    service.login('admin', 'pass').subscribe();
    expect(service.isAuthenticated()).toBeTruthy();
  });

  it('should return the token from getToken', () => {
    service.login('admin', 'pass').subscribe();
    const token = service.getToken();
    expect(token).toContain('dev-token-');
  });

  it('should clear session on logout', () => {
    service.login('admin', 'pass').subscribe();
    expect(service.isAuthenticated()).toBeTruthy();

    service.logout();
    expect(service.isAuthenticated()).toBeFalsy();
    expect(service.getToken()).toBeNull();
  });

  it('should return null for getSession when not logged in', () => {
    expect(service.getSession()).toBeNull();
  });
});
