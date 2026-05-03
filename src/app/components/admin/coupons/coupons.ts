import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { CouponService } from '../../../services/api.service';
import { CouponForm } from './coupon-form';

@Component({
  selector: 'app-coupons',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatDialogModule, MatCardModule],
  template: `
    <div class="admin-container">
      <div class="header">
        <h1>Coupons Management</h1>
        <button mat-raised-button color="primary" (click)="openAddDialog()">
          <mat-icon>add</mat-icon>
          Create Coupon
        </button>
      </div>

      <table mat-table [dataSource]="coupons" class="mat-elevation-z2" *ngIf="coupons.length > 0; else noData">
        <ng-container matColumnDef="code">
          <th mat-header-cell *matHeaderCellDef>Code</th>
          <td mat-cell *matCellDef="let c"><strong>{{ c.code }}</strong></td>
        </ng-container>

        <ng-container matColumnDef="discount">
          <th mat-header-cell *matHeaderCellDef>Discount</th>
          <td mat-cell *matCellDef="let c">
            {{ c.value }} {{ c.discountType === 'PERCENTAGE' ? '%' : '$' }}
          </td>
        </ng-container>

        <ng-container matColumnDef="usage">
          <th mat-header-cell *matHeaderCellDef>Usage</th>
          <td mat-cell *matCellDef="let c">{{ c.currentUsage || 0 }} / {{ c.maxUsage || '∞' }}</td>
        </ng-container>

        <ng-container matColumnDef="expiry">
          <th mat-header-cell *matHeaderCellDef>Expires</th>
          <td mat-cell *matCellDef="let c">{{ c.endDate | date:'shortDate' }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let c">
            <button mat-icon-button color="primary" (click)="openEditDialog(c)">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button color="warn" (click)="deleteCoupon(c.id)">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>

      <ng-template #noData>
        <mat-card class="mt-4">
          <mat-card-content>
            <p class="p-4 text-center text-gray-500">No active coupons found. Create one to get started.</p>
          </mat-card-content>
        </mat-card>
      </ng-template>
    </div>
  `,
  styles: [`
    .admin-container { max-width: 1000px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .mt-4 { margin-top: 1rem; }
    .p-4 { padding: 1rem; }
    .text-center { text-align: center; }
    .text-gray-500 { color: #6b7280; }
    table { width: 100%; background: white; border-radius: 8px; }
  `]
})
export class Coupons implements OnInit {
  private couponService = inject(CouponService);
  private dialog = inject(MatDialog);

  coupons: any[] = [];
  displayedColumns = ['code', 'discount', 'usage', 'expiry', 'actions'];

  ngOnInit() {
    this.loadCoupons();
  }

  loadCoupons() {
    this.couponService.getCoupons().subscribe((c: any) => this.coupons = c);
  }

  openAddDialog() {
    const dialogRef = this.dialog.open(CouponForm, { width: '500px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;
        const payload = {
          ...result,
          createdBy: user?.id || 1,
          createdByRole: user?.role || 'ADMIN'
        };
        this.couponService.createCoupon(payload).subscribe(() => this.loadCoupons());
      }
    });
  }

  openEditDialog(coupon: any) {
    const dialogRef = this.dialog.open(CouponForm, { 
      width: '500px',
      data: coupon
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.couponService.updateCoupon(coupon.id, result).subscribe(() => this.loadCoupons());
      }
    });
  }

  deleteCoupon(id: number) {
    if (confirm('Are you sure you want to delete this coupon?')) {
      this.couponService.deleteCoupon(id).subscribe(() => this.loadCoupons());
    }
  }
}
