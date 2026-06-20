import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DocumentService } from '../services/document.service';
import { DocumentDetail } from '../models/document.model';

@Component({
  selector: 'app-document-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="detail-container">
      <button mat-stroked-button (click)="goBack()" class="back-btn">
        <mat-icon>arrow_back</mat-icon>
        Back to Dashboard
      </button>

      @if (loading) {
        <p class="loading-text">Loading document...</p>
      }

      @if (document) {
        <mat-card class="doc-header">
          <mat-card-header>
            <mat-card-title>{{ document.filename }}</mat-card-title>
            <mat-card-subtitle>
              Uploaded {{ document.uploadDate | date:'medium' }} &middot;
              <mat-chip [color]="getStatusColor(document.status)" highlighted>
                {{ document.status }}
              </mat-chip>
            </mat-card-subtitle>
          </mat-card-header>
        </mat-card>

        <h3>Extracted Fields</h3>

        @if (document.formFields.length === 0) {
          <mat-card class="empty-card">
            <mat-card-content>
              <p>No extraction results available yet.</p>
            </mat-card-content>
          </mat-card>
        }

        <div class="fields-grid">
          @for (field of document.formFields; track field.label) {
            <mat-card class="field-card">
              <mat-card-header>
                <mat-card-title>{{ field.label }}</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <p class="field-value">{{ field.value }}</p>
                @if (field.confidence !== undefined) {
                  <mat-chip
                    class="confidence-chip"
                    [color]="getConfidenceColor(field.confidence)"
                    highlighted
                  >
                    {{ field.confidence | percent }}
                  </mat-chip>
                }
              </mat-card-content>
            </mat-card>
          }
        </div>

        @if (document.errorMessage) {
          <mat-card class="error-card">
            <mat-card-content>
              <p><strong>Error:</strong> {{ document.errorMessage }}</p>
            </mat-card-content>
          </mat-card>
        }
      }
    </div>
  `,
  styles: [`
    .detail-container {
      padding: 2rem;
      max-width: 800px;
      margin: 0 auto;
    }
    .back-btn {
      margin-bottom: 1.5rem;
    }
    .loading-text {
      text-align: center;
      padding: 2rem;
      color: #888;
    }
    .doc-header {
      margin-bottom: 2rem;
    }
    .doc-header mat-card-title {
      font-size: 1.25rem;
      font-weight: 600;
    }
    h3 {
      margin: 0 0 1rem;
      font-size: 1.1rem;
      font-weight: 500;
    }
    .fields-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .field-card mat-card-title {
      font-size: 0.9rem;
      font-weight: 500;
      color: #666;
    }
    .field-value {
      font-size: 1.1rem;
      font-weight: 500;
      margin: 0.5rem 0;
    }
    .confidence-chip {
      font-size: 0.75rem;
    }
    .empty-card,
    .error-card {
      margin-bottom: 1rem;
    }
  `],
})
export class DocumentDetailComponent implements OnInit {
  document: DocumentDetail | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private documentService: DocumentService,
    private snackBar: MatSnackBar,
    private title: Title,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.title.setTitle('Document Detail - Saldare');

    this.documentService.getDocument(id).subscribe({
      next: (doc) => {
        this.document = doc;
        this.loading = false;
        this.title.setTitle(`${doc.filename} - Saldare`);
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 404) {
          this.snackBar.open('Document not found', 'Dismiss', { duration: 5000 });
        } else {
          this.snackBar.open('Failed to load document', 'Dismiss', { duration: 5000 });
        }
        this.router.navigate(['/dashboard']);
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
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

  getConfidenceColor(confidence: number): string {
    if (confidence >= 0.9) return 'primary';
    if (confidence >= 0.7) return 'accent';
    return 'warn';
  }
}
