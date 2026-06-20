import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { BehaviorSubject, Observable, finalize } from 'rxjs';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DocumentService } from '../services/document.service';
import { AuthService } from '../services/auth.service';
import { DocumentSummary } from '../models/document.model';

type UploadState = 'idle' | 'uploading' | 'success' | 'error';

const ALLOWED_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/tiff'];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatCardModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav mode="side" opened class="sidenav">
        <mat-nav-list>
          <mat-list-item disabled>
            <mat-icon matListItemIcon>description</mat-icon>
            <span matListItemTitle>Documents</span>
          </mat-list-item>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar color="primary" class="toolbar">
          <span>Saldare</span>
          <span class="toolbar-spacer"></span>
          <button mat-button (click)="logout()">Logout</button>
        </mat-toolbar>

        <div class="content">
          <h2>Upload Document</h2>

          <div
            class="upload-zone"
            [class.dragging]="isDragging"
            (dragover)="onDragOver($event)"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop($event)"
            (click)="fileInput.click()"
          >
            <input
              #fileInput
              type="file"
              hidden
              [accept]="'.pdf,.png,.jpg,.jpeg,.tiff'"
              (change)="onFileSelected($event)"
            />
            <mat-icon class="upload-icon">cloud_upload</mat-icon>
            <p>Click or drag a file here to upload</p>
            <p class="upload-hint">PDF, PNG, JPEG, TIFF — Max 5MB</p>
          </div>

          @if (uploadState === 'uploading') {
            <mat-progress-bar mode="indeterminate" class="upload-progress" />
          }

          <div class="list-header">
            <h2>Documents</h2>
            <button mat-stroked-button (click)="refresh()" [disabled]="loading">
              <mat-icon>refresh</mat-icon>
              Refresh
            </button>
          </div>

          @if (loading) {
            <div class="loading-spinner">
              <mat-spinner diameter="32" />
            </div>
          }

          <table mat-table [dataSource]="(documents$ | async) ?? []" class="doc-table">
            <ng-container matColumnDef="filename">
              <th mat-header-cell *matHeaderCellDef>Filename</th>
              <td mat-cell *matCellDef="let doc">
                <a (click)="viewDocument(doc.id)">{{ doc.filename }}</a>
              </td>
            </ng-container>

            <ng-container matColumnDef="uploadDate">
              <th mat-header-cell *matHeaderCellDef>Upload Date</th>
              <td mat-cell *matCellDef="let doc">{{ doc.uploadDate | date:'medium' }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let doc">
                <mat-chip [color]="getStatusColor(doc.status)" highlighted>
                  {{ doc.status }}
                </mat-chip>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="doc-row"></tr>
          </table>

          @if ((documents$ | async)?.length === 0) {
            <div class="empty-state">
              <p>No documents uploaded yet.</p>
            </div>
          }
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container {
      height: 100vh;
    }
    .sidenav {
      width: 200px;
    }
    .toolbar {
      display: flex;
    }
    .toolbar-spacer {
      flex: 1;
    }
    .content {
      padding: 2rem;
      max-width: 900px;
    }
    .upload-zone {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 2rem;
      text-align: center;
      cursor: pointer;
      margin-bottom: 1rem;
      transition: border-color 0.2s, background-color 0.2s;
    }
    .upload-zone.dragging {
      border-color: var(--mat-sys-primary);
      background-color: color-mix(in srgb, var(--mat-sys-primary) 10%, transparent);
    }
    .upload-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #999;
    }
    .upload-hint {
      font-size: 0.85rem;
      color: #888;
    }
    .upload-progress {
      margin-bottom: 1.5rem;
    }
    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .list-header h2 {
      margin: 0;
    }
    .doc-table {
      width: 100%;
    }
    .doc-row a {
      color: var(--mat-sys-primary);
      cursor: pointer;
      text-decoration: none;
    }
    .doc-row a:hover {
      text-decoration: underline;
    }
    .loading-spinner {
      display: flex;
      justify-content: center;
      padding: 2rem;
    }
    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #888;
    }
  `],
})
export class DashboardComponent implements OnInit {
  private documentsSubject = new BehaviorSubject<DocumentSummary[]>([]);
  documents$: Observable<DocumentSummary[]> = this.documentsSubject.asObservable();
  displayedColumns = ['filename', 'uploadDate', 'status'];
  uploadState: UploadState = 'idle';
  isDragging = false;
  loading = true;

  constructor(
    private documentService: DocumentService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private router: Router,
    private title: Title,
  ) {}

  ngOnInit(): void {
    this.title.setTitle('Dashboard - Saldare');
    this.refresh();
  }

  refresh(): void {
    this.loading = true;
    this.documentService.getDocuments()
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (docs) => this.documentsSubject.next(docs),
        error: () => {
          this.snackBar.open('Failed to load documents', 'Dismiss', { duration: 5000 });
        },
      });
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(_event: DragEvent): void {
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.uploadFile(file);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.uploadFile(file);
    }
    input.value = '';
  }

  private uploadFile(file: File): void {
    if (!ALLOWED_TYPES.includes(file.type)) {
      this.snackBar.open('Unsupported file type. Use PDF, PNG, JPEG, or TIFF.', 'Dismiss', { duration: 5000 });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.snackBar.open('File exceeds the 5MB size limit.', 'Dismiss', { duration: 5000 });
      return;
    }

    this.uploadState = 'uploading';

    this.documentService.upload(file).subscribe({
      next: () => {
        this.uploadState = 'success';
        this.snackBar.open('Upload successful', 'Dismiss', { duration: 3000 });
        this.refresh();
      },
      error: () => {
        this.uploadState = 'error';
        this.snackBar.open('Upload failed. Please try again.', 'Dismiss', { duration: 5000 });
      },
    });
  }

  viewDocument(id: string): void {
    this.router.navigate(['/documents', id]);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'done':
        return 'primary';
      case 'processing':
        return 'accent';
      case 'error':
        return 'warn';
      default:
        return 'basic';
    }
  }
}
