import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../services/auth.service';

describe('LoginComponent', () => {
  let mockAuth: { login: ReturnType<typeof vi.fn> };
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockAuth = { login: vi.fn() };
    mockRouter = { navigate: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: mockAuth },
        { provide: Router, useValue: mockRouter },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should show validation errors when fields are empty and touched', async () => {
    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;

    component.loginForm.get('username')!.markAsTouched();
    component.loginForm.get('password')!.markAsTouched();
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const errors = compiled.querySelectorAll('mat-error');
    expect(errors.length).toBe(2);
  });

  it('should call AuthService.login and navigate on valid submit', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;

    mockAuth.login.mockReturnValue(of({ username: 'test', loginTimestamp: 1, sessionToken: 'tok' }));

    component.loginForm.setValue({ username: 'admin', password: 'pass' });
    component.onSubmit();

    expect(mockAuth.login).toHaveBeenCalledWith('admin', 'pass');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should not call login on invalid form submit', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;

    component.loginForm.setValue({ username: '', password: '' });
    component.onSubmit();

    expect(mockAuth.login).not.toHaveBeenCalled();
  });
});
