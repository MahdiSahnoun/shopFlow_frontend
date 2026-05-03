import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CartService } from '../../../services/api.service';
import { StripeService } from '../../../services/payment.service';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="success-container">
      <mat-card class="success-card">
        <div *ngIf="loading" class="loading-state">
          <mat-spinner diameter="50"></mat-spinner>
          <p>Confirming your payment...</p>
        </div>

        <div *ngIf="!loading && !error">
          <div class="icon-section">
            <mat-icon class="success-icon">check_circle</mat-icon>
          </div>
          <h1>Payment Successful!</h1>
          <p>Thank you for your purchase. Your order has been placed successfully and is being processed.</p>
          <div class="action-buttons">
            <button mat-raised-button color="primary" routerLink="/portal/orders">View My Orders</button>
            <button mat-stroked-button routerLink="/portal/products">Continue Shopping</button>
          </div>
        </div>

        <div *ngIf="!loading && error" class="error-state">
          <mat-icon color="warn" class="error-icon">error</mat-icon>
          <h1>Payment Confirmation Failed</h1>
          <p>{{ error }}</p>
          <button mat-raised-button color="primary" routerLink="/portal/cart">Return to Cart</button>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .success-container { display: flex; justify-content: center; align-items: center; min-height: 60vh; padding: 20px; }
    .success-card { max-width: 500px; width: 100%; text-align: center; padding: 40px 20px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
    .icon-section { margin-bottom: 24px; }
    .success-icon { font-size: 80px; height: 80px; width: 80px; color: #4caf50; }
    .error-icon { font-size: 80px; height: 80px; width: 80px; }
    h1 { color: #2c3e50; margin-bottom: 16px; }
    p { color: #7f8c8d; margin-bottom: 32px; line-height: 1.6; }
    .action-buttons { display: flex; flex-direction: column; gap: 12px; }
    .loading-state, .error-state { display: flex; flex-direction: column; align-items: center; gap: 20px; }
    @media (min-width: 600px) { .action-buttons { flex-direction: row; justify-content: center; } }
  `]
})
export class PaymentSuccess implements OnInit {
  private cartService = inject(CartService);
  private stripeService = inject(StripeService);
  private route = inject(ActivatedRoute);

  loading = true;
  error: string | null = null;

  ngOnInit() {
    const sessionId = this.route.snapshot.queryParams['session_id'];
    if (sessionId) {
      this.stripeService.confirmPayment(sessionId).subscribe({
        next: () => {
          this.loading = false;
          this.cartService.updateCartCount();
          console.log('✓ Payment confirmed successfully');
        },
        error: (err) => {
          this.loading = false;
          this.error = "We couldn't confirm your payment status. Please contact support.";
          console.error("Payment confirmation error:", err);
        }
      });
    } else {
      this.loading = false;
      this.error = "No session ID found.";
    }
  }
}
