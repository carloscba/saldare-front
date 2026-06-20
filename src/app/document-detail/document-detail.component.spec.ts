import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { DocumentDetailComponent } from './document-detail.component';
import { DocumentService } from '../services/document.service';
import { DocumentDetail } from '../models/document.model';

describe('DocumentDetailComponent', () => {
  let mockDocumentService: { getDocument: ReturnType<typeof vi.fn> };
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };

  const testDoc: DocumentDetail = {
    id: '1',
    filename: 'invoice.pdf',
    uploadDate: '2026-01-01T00:00:00Z',
    status: 'done',
    formFields: [
      { label: 'Invoice Number', value: 'INV-001', confidence: 0.98 },
      { label: 'Total Amount', value: '$1,250.00', confidence: 0.95 },
    ],
  };

  beforeEach(async () => {
    mockDocumentService = {
      getDocument: vi.fn(),
    };
    mockRouter = {
      navigate: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [DocumentDetailComponent],
      providers: [
        { provide: DocumentService, useValue: mockDocumentService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    mockDocumentService.getDocument.mockReturnValue(of(testDoc));
    const fixture = TestBed.createComponent(DocumentDetailComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load document on init', () => {
    mockDocumentService.getDocument.mockReturnValue(of(testDoc));
    const fixture = TestBed.createComponent(DocumentDetailComponent);
    fixture.detectChanges();

    expect(mockDocumentService.getDocument).toHaveBeenCalledWith('1');
    expect(fixture.componentInstance.document).toEqual(testDoc);
    expect(fixture.componentInstance.loading).toBeFalsy();
  });

  it('should display extraction fields', async () => {
    mockDocumentService.getDocument.mockReturnValue(of(testDoc));
    const fixture = TestBed.createComponent(DocumentDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('.field-card');
    expect(cards.length).toBe(2);
    expect(compiled.textContent).toContain('Invoice Number');
    expect(compiled.textContent).toContain('INV-001');
    expect(compiled.textContent).toContain('Total Amount');
    expect(compiled.textContent).toContain('$1,250.00');
  });

  it('should show empty state when no fields', async () => {
    mockDocumentService.getDocument.mockReturnValue(of({ ...testDoc, formFields: [] }));
    const fixture = TestBed.createComponent(DocumentDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('No extraction results available yet');
  });

  it('should handle 404 error', () => {
    mockDocumentService.getDocument.mockReturnValue(throwError(() => ({ status: 404 })));
    const fixture = TestBed.createComponent(DocumentDetailComponent);
    fixture.detectChanges();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/dashboard']);
    expect(fixture.componentInstance.loading).toBeFalsy();
    expect(fixture.componentInstance.document).toBeNull();
  });
});
