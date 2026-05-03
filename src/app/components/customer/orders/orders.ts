import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { OrderService } from '../../../services/api.service';
import { Order } from '../../../models/models';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatCardModule, MatIconModule],
  template: `
    <div class="orders-container">
      <div class="orders-header">
        <div class="orders-icon"><mat-icon>shopping_bag</mat-icon></div>
        <div>
          <h1>My Orders</h1>
          <p>Track your purchases and payment status in one place.</p>
        </div>
      </div>
      <table mat-table [dataSource]="orders" class="mat-elevation-z1 orders-table">
        <ng-container matColumnDef="date">
          <th mat-header-cell *matHeaderCellDef="let o">Date</th>
          <td mat-cell *matCellDef="let o">{{ o.dateCommande | date:'medium' }}</td>
        </ng-container>
        <ng-container matColumnDef="total">
          <th mat-header-cell *matHeaderCellDef="let o">Total</th>
          <td mat-cell *matCellDef="let o">{{ o.totalTTC | currency }}</td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef="let o">Status</th>
          <td mat-cell *matCellDef="let o">
            <span class="status-badge" [ngClass]="{'paid': o.isPaid, 'pending': !o.isPaid}">
              <mat-icon>{{ o.isPaid ? 'check_circle' : 'schedule' }}</mat-icon>
              {{ o.isPaid ? 'PAID' : 'PENDING' }}
            </span>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="['date', 'total', 'status']"></tr>
        <tr mat-row *matRowDef="let row; columns: ['date', 'total', 'status'];"></tr>
      </table>
    </div>
  `,
  styles: [`
    .orders-container { max-width: 1000px; margin: 0 auto; }
    .orders-header {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 20px;
    }
    .orders-icon {
      width: 52px;
      height: 52px;
      border-radius: 18px;
      display: grid;
      place-items: center;
      background: rgba(45, 104, 196, 0.1);
      color: #2D68C4;
      flex: 0 0 auto;
    }
    .orders-icon mat-icon {
      font-size: 26px;
      width: 26px;
      height: 26px;
    }
    h1 { margin: 0; color: var(--shop-text); font-size: 2rem; font-weight: 800; }
    .orders-header p { margin: 4px 0 0; color: var(--shop-text-muted); }
    .orders-table { width: 100%; margin-top: 12px; border-radius: 24px; overflow: hidden; }
    .status-badge {
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .status-badge mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .status-badge.paid { background: rgba(34, 197, 94, 0.1); color: #166534; }
    .status-badge.pending { background: rgba(245, 158, 11, 0.12); color: #92400e; }
  `]
})
export class Orders implements OnInit {
  private orderService = inject(OrderService);
  orders: any[] = [];
  
  ngOnInit() { 
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      this.loadOrders(user.id);
    }
  }

  private loadOrders(customerId: number) {
    this.orderService.getMyOrders(customerId).subscribe({
      next: (response: any) => {
        // Handle both array and paginated response
        this.orders = Array.isArray(response) ? response : (response.content || []);
      },
      error: (err) => console.error('Error loading orders:', err)
    });
  }
}
