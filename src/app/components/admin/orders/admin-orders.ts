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
import { Order } from '../../../models/models';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { OrderDetailsDialog } from '../../shared/order-details-dialog/order-details-dialog';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatButtonModule, MatIconModule, 
    MatDatepickerModule, MatNativeDateModule, MatInputModule,
    MatFormFieldModule, MatSlideToggleModule, MatDialogModule, FormsModule, MatTooltipModule
  ],
  template: `
    <div class="admin-container">
      <div class="header">
        <h1>Global Orders Management</h1>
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
      </div>

      <table mat-table [dataSource]="filteredOrders" class="mat-elevation-z2">
        <ng-container matColumnDef="id">
          <th mat-header-cell *matHeaderCellDef>ID</th>
          <td mat-cell *matCellDef="let o">#{{ o.id }}</td>
        </ng-container>
        <ng-container matColumnDef="date">
          <th mat-header-cell *matHeaderCellDef>Date</th>
          <td mat-cell *matCellDef="let o">{{ o.dateCommande | date:'short' }}</td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let o">
            <span class="badge">{{ o.statut }}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="total">
          <th mat-header-cell *matHeaderCellDef>Total</th>
          <td mat-cell *matCellDef="let o">{{ o.totalTTC || o.total | currency }}</td>
        </ng-container>
        <ng-container matColumnDef="isPaid">
          <th mat-header-cell *matHeaderCellDef>Payment Status</th>
          <td mat-cell *matCellDef="let o">
            <mat-slide-toggle [checked]="o.isPaid" (change)="togglePaidStatus(o)" [disabled]="o.isPaid"></mat-slide-toggle>
            <span class="paid-badge" [class.paid]="o.isPaid">{{ o.isPaid ? 'PAID' : 'PENDING' }}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let o">
            <button mat-icon-button color="primary" (click)="confirmPayment(o)" [disabled]="o.isPaid" title="Confirm Payment">
              <mat-icon>check_circle</mat-icon>
            </button>
            <button mat-icon-button color="accent" (click)="viewDetails(o)" title="View Details">
              <mat-icon>visibility</mat-icon>
            </button>
            <button mat-icon-button color="warn" (click)="deleteOrder(o)" title="Delete Order">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="['id', 'date', 'status', 'total', 'isPaid', 'actions']"></tr>
        <tr mat-row *matRowDef="let row; columns: ['id', 'date', 'status', 'total', 'isPaid', 'actions'];"></tr>
      </table>
    </div>
  `,
  styles: [`
    .admin-container { max-width: 1200px; margin: 0 auto; padding: 20px; }
    .header { margin-bottom: 24px; }
    .filters { 
      display: flex; 
      gap: 12px; 
      margin-bottom: 24px;
      flex-wrap: wrap;
      align-items: center;
    }
    .filters mat-form-field { width: 200px; }
    table { width: 100%; background: white; border-radius: 8px; }
    .badge { 
      padding: 4px 8px; 
      background: #e2e8f0; 
      border-radius: 4px; 
      font-size: 11px; 
      font-weight: 600; 
    }
    .paid-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      margin-left: 8px;
      background: #fef08a;
      color: #854d0e;
    }
    .paid-badge.paid {
      background: #dcfce7;
      color: #166534;
    }
    button[mat-icon-button] { margin-right: 8px; }
  `]
})
export class AdminOrders implements OnInit {
  private orderService = inject(OrderService);
  private dialog = inject(MatDialog);
  
  orders: Order[] = [];
  filteredOrders: Order[] = [];

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.orderService.getOrders().subscribe({
      next: (orders) => {
        this.orders = orders.map(o => ({ ...o, isPaid: o.isPaid ?? false }));
        this.filteredOrders = [...this.orders];
      },
      error: (err) => console.error('Error loading orders:', err)
    });
  }

  onDateFilter(date: Date) {
    if (!date) {
      this.loadOrders();
      return;
    }
    
    // Format date as YYYY-MM-DD for backend
    const dateStr = date.toISOString().split('T')[0];
    
    this.orderService.getOrdersByDate(dateStr).subscribe({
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
    const today = new Date().toISOString().split('T')[0];
    
    this.orderService.getOrdersByDate(today).subscribe({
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
    this.loadOrders();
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
}

