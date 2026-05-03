import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

@Component({
  selector: 'app-coupon-form',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ReactiveFormsModule, 
    MatDialogModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Edit Coupon' : 'Create New Coupon' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="couponForm" class="flex flex-col gap-4 mt-2">
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Coupon Code</mat-label>
          <input matInput formControlName="code" placeholder="e.g. SUMMER2026">
          <mat-error *ngIf="couponForm.get('code')?.hasError('required')">Code is required</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Description</mat-label>
          <input matInput formControlName="description" placeholder="Short description">
          <mat-error *ngIf="couponForm.get('description')?.hasError('required')">Description is required</mat-error>
        </mat-form-field>

        <div class="flex gap-4">
          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Discount Type</mat-label>
            <mat-select formControlName="discountType">
              <mat-option value="PERCENTAGE">Percentage (%)</mat-option>
              <mat-option value="FIXED">Fixed Amount ($)</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Value</mat-label>
            <input matInput type="number" formControlName="value">
            <mat-error *ngIf="couponForm.get('value')?.hasError('required')">Value is required</mat-error>
          </mat-form-field>
        </div>

        <div class="flex gap-4">
          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Max Usage</mat-label>
            <input matInput type="number" formControlName="maxUsage">
          </mat-form-field>

          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Expiration Date</mat-label>
            <input matInput [matDatepicker]="picker" formControlName="endDate" readonly (click)="picker.open()">
            <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
          </mat-form-field>
        </div>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" [disabled]="couponForm.invalid" (click)="onSave()">
        {{ data ? 'Save Changes' : 'Create Coupon' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .flex-1 { flex: 1; }
    .gap-4 { gap: 1rem; }
    .mt-2 { margin-top: 0.5rem; }
    .w-full { width: 100%; }
  `]
})
export class CouponForm implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CouponForm>);
  public data = inject(MAT_DIALOG_DATA);

  couponForm = this.fb.group({
    code: ['', Validators.required],
    description: ['', Validators.required],
    value: [null as number | null, [Validators.required, Validators.min(0.01)]],
    discountType: ['PERCENTAGE', Validators.required],
    scope: ['GLOBAL', Validators.required],
    maxUsage: [null as number | null],
    startDate: [new Date(), Validators.required],
    endDate: [null as Date | null, Validators.required],
    isActive: [true]
  });

  ngOnInit() {
    if (this.data) {
      this.couponForm.patchValue({
        ...this.data,
        startDate: this.data.startDate ? new Date(this.data.startDate) : new Date(),
        endDate: this.data.endDate ? new Date(this.data.endDate) : null
      });
    }
  }

  onCancel() {
    this.dialogRef.close();
  }

  onSave() {
    if (this.couponForm.valid) {
      const formValue = this.couponForm.value;
      
      // Helper function to format date for LocalDateTime (yyyy-MM-ddTHH:mm:ss)
      const formatDate = (date: any) => {
        if (!date) return null;
        const d = new Date(date);
        const pad = (n: number) => n.toString().padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
      };

      const payload = {
        ...formValue,
        value: Number(formValue.value),
        maxUsage: formValue.maxUsage ? Number(formValue.maxUsage) : null,
        startDate: formatDate(formValue.startDate),
        endDate: formatDate(formValue.endDate)
      };
      this.dialogRef.close(payload);
    }
  }
}
