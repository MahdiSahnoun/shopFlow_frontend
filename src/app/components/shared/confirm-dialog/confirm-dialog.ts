import { Component, Inject } from '@angular/core';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  color?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="confirm-shell">
      <div class="confirm-header">
        <div class="confirm-icon" [style.color]="data.color === 'warn' ? '#e11d48' : '#2D68C4'" [style.background]="data.color === 'warn' ? 'rgba(225, 29, 72, 0.1)' : 'rgba(45, 104, 196, 0.1)'">
          <mat-icon>{{ data.color === 'warn' ? 'report_problem' : 'help_outline' }}</mat-icon>
        </div>
        <h2 mat-dialog-title>{{ data.title || 'Confirm Action' }}</h2>
      </div>
      <mat-dialog-content>
        {{ data.message || 'Are you sure you want to proceed?' }}
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">
          {{ data.cancelText || 'Cancel' }}
        </button>
        <button mat-raised-button 
                [color]="data.color === 'warn' ? 'warn' : 'primary'"
                [class.confirm-btn]="!data.color" 
                (click)="onConfirm()">
          {{ data.confirmText || 'Confirm' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .confirm-shell {
      padding: 24px;
      min-width: 320px;
      background: linear-gradient(180deg, #ffffff, #fbfdff);
    }

    .confirm-header {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 8px;
    }

    .confirm-icon {
      width: 48px;
      height: 48px;
      border-radius: 16px;
      display: grid;
      place-items: center;
      background: rgba(45, 104, 196, 0.1);
      color: #2D68C4;
      flex: 0 0 auto;
    }

    .confirm-icon mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    h2[mat-dialog-title] {
      margin: 0;
      padding: 0;
    }

    mat-dialog-content {
      padding: 12px 0 24px;
      color: #475569;
      line-height: 1.6;
    }

    mat-dialog-actions {
      padding: 0;
      gap: 10px;
    }

    .confirm-btn {
      background: linear-gradient(135deg, #FF4500, #ff6a2a);
      color: #fff;
    }
  `]
})
export class ConfirmDialog {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialog>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}

  onCancel() { this.dialogRef.close(false); }
  onConfirm() { this.dialogRef.close(true); }
}
