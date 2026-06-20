import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { DashboardComponent } from './dashboard.component';
import { DocumentService } from '../services/document.service';
import { AuthService } from '../services/auth.service';
import { DocumentSummary } from '../models/document.model';

describe('DashboardComponent', () => {
  let mockDocumentService: { upload: ReturnType<typeof vi.fn>; getDocuments: ReturnType<typeof vi.fn> };
  let mockAuthService: { logout: ReturnType<typeof vi.fn> };
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };

  const testDocs: DocumentSummary[] = [
    { id: '1', filename: 'test.pdf', uploadDate: '2026-01-01T00:00:00Z', status: 'done', fileSize: 1024 },
  ];

  beforeEach(async () => {
    mockDocumentService = {
      upload: vi.fn().mockReturnValue(of({ id: '2', filename: 'new.pdf', status: 'processing' })),
      getDocuments: vi.fn().mockReturnValue(of(testDocs)),
    };
    mockAuthService = {
      logout: vi.fn(),
    };
    mockRouter = {
      navigate: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        { provide: DocumentService, useValue: mockDocumentService },
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load documents on init', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    expect(mockDocumentService.getDocuments).toHaveBeenCalled();
  });

  it('should display documents in the table', async () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const rows = compiled.querySelectorAll('.doc-row');
    expect(rows.length).toBe(1);
  });

  it('should transition through upload states', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    const component = fixture.componentInstance;

    const file = new File(['test'], 'new.pdf', { type: 'application/pdf' });

    expect(component.uploadState).toBe('idle');
    (component as any).uploadFile(file);

    expect(mockDocumentService.upload).toHaveBeenCalledWith(file);
    expect(component.uploadState).toBe('success');
  });

  it('should reject unsupported file types', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    const component = fixture.componentInstance;

    const file = new File(['test'], 'test.exe', { type: 'application/x-msdownload' });
    (component as any).uploadFile(file);

    expect(mockDocumentService.upload).not.toHaveBeenCalled();
  });

  it('should show empty state when no documents', async () => {
    mockDocumentService.getDocuments.mockReturnValue(of([]));

    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.empty-state')).toBeTruthy();
  });

  it('should logout and navigate to login', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    const component = fixture.componentInstance;

    component.logout();

    expect(mockAuthService.logout).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
  });
});
