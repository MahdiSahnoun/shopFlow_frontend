import { Component, Inject } from '@angular/core';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Order } from '../../../models/models';

@Component({
  selector: 'app-order-details-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title>Order Details #{{ order.id }}</h2>
    <mat-dialog-content>
      <div class="order-details">
        <div class="detail-section">
          <h3>Order Information</h3>
          <div class="detail-row">
            <span class="label">Order Number:</span>
            <span class="value">{{ order.numeroCommande }}</span>
          </div>
          <div class="detail-row">
            <span class="label">Date:</span>
            <span class="value">{{ order.dateCommande | date:'short' }}</span>
          </div>
          <div class="detail-row">
            <span class="label">Payment Status:</span>
            <span class="value status-pill" [ngClass]="{'paid': order.isPaid, 'pending': !order.isPaid}">
              <mat-icon>{{ order.isPaid ? 'check_circle' : 'schedule' }}</mat-icon>
              {{ order.isPaid ? 'PAID' : 'PENDING' }}
            </span>
          </div>
        </div>

        <div class="detail-section">
          <h3>Items</h3>
          <div class="items-list">
            <div *ngFor="let item of order.items" class="item-card">
              <div class="item-name">
                <strong>{{ item.productName || 'Product #' + item.productId }}</strong>
              </div>
              <div class="item-details">
                <div class="item-row">
                  <span>Quantity:</span>
                  <span>{{ item.quantite }}</span>
                </div>
                <div class="item-row">
                  <span>Unit Price:</span>
                  <span>{{ item.prixUnitaire }}€</span>
                </div>
                <div class="item-row item-subtotal">
                  <span>Subtotal:</span>
                  <span>{{ (item.quantite * item.prixUnitaire) | number:'1.2-2' }}€</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>Order Summary</h3>
          <div class="detail-row">
            <span class="label">Subtotal:</span>
            <span class="value">{{ order.sousTotal }}€</span>
          </div>
          <div class="detail-row">
            <span class="label">Discount:</span>
            <span class="value">{{ order.remise }}€</span>
          </div>
          <div class="detail-row total">
            <span class="label">Total:</span>
            <span class="value">{{ (order.totalTTC || order.total) }}€</span>
          </div>
        </div>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button color="primary" (click)="onClose()">Close</button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content {
      padding: 20px 0;
      max-width: 600px;
      max-height: 600px;
      overflow-y: auto;
    }

    .order-details {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .detail-section {
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 15px;
    }

    .detail-section:last-child {
      border-bottom: none;
    }

    .detail-section h3 {
      margin: 0 0 12px 0;
      font-size: 14px;
      font-weight: 600;
      color: #374151;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      font-size: 13px;
    }

    .detail-row.total {
      border-top: 1px solid #e5e7eb;
      padding-top: 12px;
      font-weight: 600;
      font-size: 14px;
    }

    .label {
      color: #6b7280;
      font-weight: 500;
    }

    .value {
      color: #111827;
      font-weight: 500;
    }

    .value.paid {
      color: #16a34a;
      font-weight: 600;
    }

    .value.pending {
      color: #dc2626;
      font-weight: 600;
    }

    .items-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .item-card {
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      padding: 12px;
      background: #f9fafb;
    }

    .item-name {
      font-weight: 700;
      font-size: 15px;
      color: #1f2937;
      margin-bottom: 12px;
      word-wrap: break-word;
      overflow-wrap: break-word;
      line-height: 1.4;
      display: block;
      min-height: 20px;
    }

    .item-details {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .item-row {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      padding: 6px 0;
      color: #6b7280;
    }

    .item-row span:last-child {
      color: #111827;
      font-weight: 500;
    }

    .item-row.item-subtotal {
      border-top: 1px solid #e5e7eb;
      padding-top: 8px;
      font-weight: 600;
      color: #111827;
    }

    mat-dialog-actions {
      padding-top: 20px;
    }
  `]
})
export class OrderDetailsDialog {
  constructor(
    public dialogRef: MatDialogRef<OrderDetailsDialog>,
    @Inject(MAT_DIALOG_DATA) public order: Order
  ) {}

  onClose() {
    this.dialogRef.close();
  }
}
