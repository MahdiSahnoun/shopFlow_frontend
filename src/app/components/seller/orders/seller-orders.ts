import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { OrderService } from '../../../services/api.service';
import { Order, User } from '../../../models/models';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { OrderDetailsDialog } from '../../shared/order-details-dialog/order-details-dialog';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-seller-orders',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatButtonModule, MatIconModule, 
    MatDatepickerModule, MatNativeDateModule, MatInputModule,
    MatFormFieldModule, MatSlideToggleModule, MatDialogModule, FormsModule, MatTooltipModule
  ],
  template: `
    <div class="seller-container">
      <div class="header">
        <h1><mat-icon>inventory_2</mat-icon> My Orders Management</h1>
        <p class="subtitle">Manage your orders and confirm payments</p>
      </div>
      
      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Filter by Date</mat-label>
          <input matInput [matDatepicker]="picker" (dateChange)="onDateFilter($event.value)" placeholder="Select date">
          <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
        </mat-form-field>
        <button mat-raised-button color="primary" (click)="showTodayOrders()">Today's Orders</button>
        <button mat-raised-button (click)="resetFilter()">Reset Filter</button>
        <div class="stats">
          <span class="stat-item">Total Orders: <strong>{{ orders.length }}</strong></span>
          <span class="stat-item">Paid: <strong>{{ getPaidCount() }}</strong></span>
          <span class="stat-item">Pending: <strong>{{ getPendingCount() }}</strong></span>
        </div>
      </div>

      <div *ngIf="filteredOrders.length === 0" class="no-data">
        <p>No orders found</p>
      </div>

      <table mat-table [dataSource]="filteredOrders" class="mat-elevation-z2" *ngIf="filteredOrders.length > 0">
        <ng-container matColumnDef="id">
          <th mat-header-cell *matHeaderCellDef>Order ID</th>
          <td mat-cell *matCellDef="let o">#{{ o.id }}</td>
        </ng-container>
        <ng-container matColumnDef="date">
          <th mat-header-cell *matHeaderCellDef>Order Date</th>
          <td mat-cell *matCellDef="let o">{{ o.dateCommande | date:'short' }}</td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Order Status</th>
          <td mat-cell *matCellDef="let o">
            <span class="status-badge" [ngClass]="getStatusClass(o.statut)">{{ o.statut }}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="items">
          <th mat-header-cell *matHeaderCellDef>Items</th>
          <td mat-cell *matCellDef="let o">{{ o.items.length }} item(s)</td>
        </ng-container>
        <ng-container matColumnDef="total">
          <th mat-header-cell *matHeaderCellDef>Order Total</th>
          <td mat-cell *matCellDef="let o">{{ o.totalTTC || o.total | currency }}</td>
        </ng-container>
        <ng-container matColumnDef="isPaid">
          <th mat-header-cell *matHeaderCellDef>Payment Status</th>
          <td mat-cell *matCellDef="let o">
            <div class="payment-status">
              <mat-slide-toggle 
                [checked]="o.isPaid" 
                (change)="togglePaidStatus(o)" 
                [disabled]="o.isPaid"
                class="toggle">
              </mat-slide-toggle>
              <span class="paid-badge" [class.paid]="o.isPaid">
                <mat-icon>{{ o.isPaid ? 'check_circle' : 'schedule' }}</mat-icon>
                {{ o.isPaid ? 'PAID' : 'PENDING' }}
              </span>
            </div>
          </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let o">
            <button 
              mat-icon-button 
              color="primary" 
              (click)="confirmPayment(o)" 
              [disabled]="o.isPaid" 
              matTooltip="Confirm Payment"
              class="action-btn">
              <mat-icon>check_circle</mat-icon>
            </button>
            <button 
              mat-icon-button 
              color="accent" 
              (click)="viewDetails(o)"
              matTooltip="View Details"
              class="action-btn">
              <mat-icon>visibility</mat-icon>
            </button>
            <button 
              mat-icon-button 
              color="warn" 
              (click)="deleteOrder(o)"
              matTooltip="Delete Order"
              class="action-btn">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="['id', 'date', 'status', 'items', 'total', 'isPaid', 'actions']"></tr>
        <tr mat-row *matRowDef="let row; columns: ['id', 'date', 'status', 'items', 'total', 'isPaid', 'actions'];"></tr>
      </table>
    </div>
  `,
  styles: [`
    .seller-container { 
      max-width: 1200px; 
      margin: 0 auto; 
      padding: 24px;
    }
    
    .header { 
      margin-bottom: 32px;
    }
    
    .header h1 {
      font-size: 28px;
      margin: 0 0 8px 0;
      color: var(--shop-text);
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .header .subtitle {
      color: var(--shop-text-muted);
      margin: 0;
      font-size: 14px;
    }
    
    .filters { 
      display: flex; 
      gap: 12px; 
      margin-bottom: 24px;
      flex-wrap: wrap;
      align-items: center;
      background: linear-gradient(180deg, #ffffff, #fbfdff);
      padding: 16px;
      border-radius: 24px;
      border: 1px solid var(--shop-border);
    }
    
    .filters mat-form-field { 
      width: 200px;
    }
    
    .stats {
      display: flex;
      gap: 24px;
      margin-left: auto;
      flex-wrap: wrap;
    }
    
    .stat-item {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--shop-text-muted);
      font-size: 14px;
    }
    
    .stat-item strong {
      font-size: 18px;
      color: var(--shop-text);
    }
    
    table { 
      width: 100%; 
      background: white; 
      border-radius: 24px;
    }
    
    .status-badge {
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      display: inline-block;
      background: #e5e7eb;
      color: #374151;
    }
    
    .status-badge.pending { background: #fef3c7; color: #92400e; }
    .status-badge.processing { background: #bfdbfe; color: #1e40af; }
    .status-badge.completed { background: #dcfce7; color: #166534; }
    .status-badge.cancelled { background: #fee2e2; color: #991b1b; }
    
    .payment-status {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .toggle {
      transform: scale(0.85);
    }
    
    .paid-badge {
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      background: #fef08a;
      color: #854d0e;
    }
    
    .paid-badge.paid {
      background: #dcfce7;
      color: #166534;
    }
    
    .action-btn { 
      margin-right: 4px;
    }
    
    .no-data {
      text-align: center;
      padding: 48px 24px;
      color: #9ca3af;
    }
  `]
})
export class SellerOrders implements OnInit {
  private orderService = inject(OrderService);
  private dialog = inject(MatDialog);
  
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  currentUser: User | null = null;

  ngOnInit() {
    this.loadCurrentUser();
    this.loadSellerOrders();
  }

  private loadCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      this.currentUser = JSON.parse(userStr);
    }
  }

  loadSellerOrders() {
    if (!this.currentUser) return;
    
    this.orderService.getSellerOrders(this.currentUser.id).subscribe({
      next: (orders) => {
        this.orders = orders.map(o => ({ ...o, isPaid: o.isPaid ?? false }));
        this.filteredOrders = [...this.orders];
      },
      error: (err) => console.error('Error loading seller orders:', err)
    });
  }

  onDateFilter(date: Date) {
    if (!date) {
      this.loadSellerOrders();
      return;
    }
    
    if (!this.currentUser) return;
    
    // Format date as YYYY-MM-DD for backend
    const dateStr = date.toISOString().split('T')[0];
    
    this.orderService.getSellerOrdersByDate(this.currentUser.id, dateStr).subscribe({
      next: (orders) => {
        this.filteredOrders = orders.map(o => ({ ...o, isPaid: o.isPaid ?? false }));
      },
      error: (err) => {
        console.error('Error filtering orders by date:', err);
        // Fallback to client-side filtering
        const filterDate = new Date(date).toDateString();
        this.filteredOrders = this.orders.filter(o => {
          const orderDate = new Date(o.dateCommande).toDateString();
          return orderDate === filterDate;
        });
      }
    });
  }

  showTodayOrders() {
    if (!this.currentUser) return;
    
    const today = new Date().toISOString().split('T')[0];
    
    this.orderService.getSellerOrdersByDate(this.currentUser.id, today).subscribe({
      next: (orders) => {
        this.filteredOrders = orders.map(o => ({ ...o, isPaid: o.isPaid ?? false }));
      },
      error: (err) => {
        console.error('Error loading today orders:', err);
        // Fallback to client-side filtering
        const todayStr = new Date().toDateString();
        this.filteredOrders = this.orders.filter(o => {
          const orderDate = new Date(o.dateCommande).toDateString();
          return orderDate === todayStr;
        });
      }
    });
  }

  resetFilter() {
    this.loadSellerOrders();
  }

  togglePaidStatus(order: Order) {
    if (order.isPaid) return;
    this.confirmPayment(order);
  }

  confirmPayment(order: Order) {
    if (order.isPaid) {
      alert('Order is already marked as paid');
      return;
    }

    const dialogRef = this.dialog.open(ConfirmDialog, {
      data: {
        title: 'Confirm Payment',
        message: `Are you sure you want to mark order #${order.id} as paid?`
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.orderService.confirmPayment(order.id!).subscribe({
          next: (updatedOrder) => {
            const index = this.orders.findIndex(o => o.id === updatedOrder.id);
            if (index !== -1) {
              this.orders[index] = { ...updatedOrder, isPaid: true };
              this.filteredOrders = this.filteredOrders.map(o => 
                o.id === updatedOrder.id ? { ...updatedOrder, isPaid: true } : o
              );
            }
            
            // Reduce stock for each product in the order
            order.items.forEach(item => {
              this.orderService.reduceProductStock(item.productId, item.quantite).subscribe({
                next: () => {
                  console.log(`Stock reduced for product ${item.productId}`);
                },
                error: (err) => {
                  console.error(`Error reducing stock for product ${item.productId}:`, err);
                }
              });
            });
            
            alert('Payment confirmed successfully and stock updated');
          },
          error: (err) => alert('Error confirming payment: ' + err.message)
        });
      }
    });
  }

  deleteOrder(order: Order) {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      data: {
        title: 'Delete Order',
        message: `Are you sure you want to delete order #${order.id}? This action cannot be undone.`
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.orderService.deleteOrder(order.id!).subscribe({
          next: () => {
            this.orders = this.orders.filter(o => o.id !== order.id);
            this.filteredOrders = this.filteredOrders.filter(o => o.id !== order.id);
            alert('Order deleted successfully');
          },
          error: (err) => alert('Error deleting order: ' + err.message)
        });
      }
    });
  }

  viewDetails(order: Order) {
    this.dialog.open(OrderDetailsDialog, {
      width: '600px',
      data: order
    });
  }

  getPaidCount(): number {
    return this.orders.filter(o => o.isPaid).length;
  }

  getPendingCount(): number {
    return this.orders.filter(o => !o.isPaid).length;
  }

  getStatusClass(status: string): string {
    const statusLower = status.toLowerCase();
    if (statusLower.includes('pending')) return 'pending';
    if (statusLower.includes('processing')) return 'processing';
    if (statusLower.includes('completed')) return 'completed';
    if (statusLower.includes('cancelled')) return 'cancelled';
    return '';
  }
}
