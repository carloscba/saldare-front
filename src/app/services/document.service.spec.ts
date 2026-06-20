import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { DocumentService } from './document.service';
import { environment } from '../../environments/environment';

describe('DocumentService', () => {
  let service: DocumentService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), DocumentService],
    });
    service = TestBed.inject(DocumentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should upload a file', () => {
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });
    const expected = { id: '1', filename: 'test.pdf', status: 'processing' };

    service.upload(file).subscribe((res) => {
      expect(res).toEqual(expected);
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/api/documents/upload`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body instanceof FormData).toBeTruthy();
    req.flush(expected);
  });

  it('should get document list', () => {
    const expected = [
      { id: '1', filename: 'test.pdf', uploadDate: '2026-01-01T00:00:00Z', status: 'done', fileSize: 1024 },
    ];

    service.getDocuments().subscribe((res) => {
      expect(res).toEqual(expected);
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/api/documents`);
    expect(req.request.method).toBe('GET');
    req.flush(expected);
  });

  it('should get document detail', () => {
    const expected = {
      id: '1',
      filename: 'test.pdf',
      uploadDate: '2026-01-01T00:00:00Z',
      status: 'done',
      formFields: [{ label: 'Total', value: '$100', confidence: 0.95 }],
    };

    service.getDocument('1').subscribe((res) => {
      expect(res).toEqual(expected);
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/api/documents/1`);
    expect(req.request.method).toBe('GET');
    req.flush(expected);
  });

  it('should delete a document', () => {
    service.deleteDocument('1').subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/api/documents/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
