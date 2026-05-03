import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatRadioModule } from '@angular/material/radio';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CartService, OrderService, AddressService } from '../../../services/api.service';
import { StripeService } from '../../../services/payment.service';
import { Cart, Address } from '../../../models/models';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatCardModule, RouterLink, MatRadioModule, FormsModule, MatDialogModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartView implements OnInit {
  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private addressService = inject(AddressService);
  private stripeService = inject(StripeService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  cart: Cart | null = null;
  displayedColumns: string[] = ['product', 'price', 'quantity', 'total', 'actions'];
  loading = false;
  paymentMode: 'CASH' | 'ONLINE' = 'CASH';

  // Coupon properties
  couponCode = '';
  discountAmount = 0;
  couponMessage = '';
  appliedCoupon: any = null;

  ngOnInit() {
    this.loadCart();
  }

  loadCart() {
    this.cartService.getCart().subscribe(c => {
      this.cart = c;
      if (this.appliedCoupon) {
        this.applyCoupon(); // Re-apply coupon if cart changes
      }
    });
  }

  removeItem(id: number) {
    this.cartService.removeFromCart(id).subscribe(() => this.loadCart());
  }

  getSubtotal(): number {
    if (!this.cart) return 0;
    return this.cart.items.reduce((total, item) => total + (item.prixUnitaire * item.quantite), 0);
  }

  applyCoupon() {
    if (!this.couponCode || !this.cart) return;

    const code = this.couponCode.trim().toUpperCase();

    // Use cart API to apply coupon so server can return cart + validation in one response
    this.cartService.applyCoupon(code).subscribe({
      next: (res: any) => {
        console.log('=== Coupon Response Received ===', res);
        
        const validation = res.couponValidation;
        const cartResp = res.cart;

        console.log('Validation object:', validation);
        console.log('Cart object:', cartResp);

        // Update client cart with returned cart (keeps server-side totals if any)
        if (cartResp) {
          this.cart = cartResp;
          console.log('Cart updated, total:', this.cart?.total);
        }

        if (validation?.isValid) {
          const subtotal = this.getSubtotal();
          console.log('=== COUPON VALID ===');
          console.log('Subtotal:', subtotal);
          console.log('Validation response:', validation);
          console.log('Coupon type:', validation.coupon?.discountType);
          
          // Always use discountAmount from backend - it's already calculated
          this.discountAmount = validation.discountAmount || 0;
          console.log('Discount amount set to:', this.discountAmount);
          console.log('Final total will be:', subtotal - this.discountAmount);

          this.appliedCoupon = validation.coupon;
          this.couponMessage = validation.message || 'Coupon appliqué!';

          // Update cart total for display
          if (this.cart) {
            this.cart.total = Math.max(0, subtotal - this.discountAmount);
          }
          
          console.log('UI should now show discount:', this.discountAmount, 'Final total:', this.getTotal());
        } else {
          this.discountAmount = 0;
          this.appliedCoupon = null;
          this.couponMessage = validation?.message || 'Code invalide.';
          console.log('Coupon is NOT valid. Message:', this.couponMessage);
        }
      },
      error: (err) => {
        console.error('=== Coupon Error ===', err);
        this.discountAmount = 0;
        this.appliedCoupon = null;
        this.couponMessage = err.error?.message || 'Erreur lors de la validation.';
        console.error('Validation error:', err);
      }
    });
  }

  getTotal(): number {
    return Math.max(0, this.getSubtotal() - this.discountAmount);
  }

  checkout() {
    if (!this.cart || this.cart.items.length === 0) return;

    if (this.paymentMode === 'CASH') {
      const dialogRef = this.dialog.open(ConfirmDialog, {
        width: '400px',
        data: {
          title: 'Confirm Order',
          message: `Are you sure you want to place this order for ${this.getTotal()}€? You will pay upon delivery.`,
          confirmText: 'Place Order',
          color: 'primary'
        }
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          this.ensureAddressAndProcess();
        }
      });
    } else {
      this.ensureAddressAndProcess();
    }
  }

  private ensureAddressAndProcess() {
    this.loading = true;
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      alert("Please login to proceed");
      this.router.navigate(['/login']);
      return;
    }

    const user = JSON.parse(userStr);
    const customerId = user.id || 1;

    this.addressService.getAddresses(customerId).subscribe({
      next: (addresses) => {
        if (addresses.length > 0) {
          this.processOrder(customerId, addresses[0].id!, user.email);
        } else {
          // Create a default address if none exists
          const defaultAddress: Address = {
            rue: 'Rue Principale',
            ville: 'Tunis',
            codePostal: '1000',
            pays: 'Tunisie',
            principal: true
          };
          this.addressService.createAddress(customerId, defaultAddress).subscribe({
            next: (newAddr) => {
              this.processOrder(customerId, newAddr.id!, user.email);
            },
            error: (err) => {
              this.loading = false;
              alert("Could not create delivery address. Please try again.");
            }
          });
        }
      },
      error: (err) => {
        this.loading = false;
        alert("Could not fetch addresses.");
      }
    });
  }

  private processOrder(customerId: number, addressId: number, email: string) {
    this.orderService.placeOrder({ 
      customerId: customerId, 
      deliveryAddressId: addressId,
      paymentMethod: this.paymentMode,
      couponCode: this.appliedCoupon ? this.appliedCoupon.code : undefined,
      items: this.cart?.items || []
    }).subscribe({
      next: (order: any) => {
        if (this.paymentMode === 'CASH') {
          this.loading = false;
          this.cartService.updateCartCount();
          this.router.navigate(['/portal/orders']);
        } else {
          // ONLINE Payment with Stripe
          const checkoutData = {
            orderId: order.id,
            customerEmail: email,
            items: this.cart?.items.map(item => ({
              name: item.productName,
              price: item.prixUnitaire,
              quantity: item.quantite
            }))
          };

          this.stripeService.createCheckoutSession(checkoutData).subscribe({
            next: (response) => {
              this.loading = false;
              if (response.url) {
                window.location.href = response.url;
              }
            },
            error: (error) => {
              this.loading = false;
              const msg = error.error?.message || "Error directing to payment gateway.";
              console.error("Stripe Error:", error);
              alert(msg);
            }
          });
        }
      },
      error: (err) => {
        this.loading = false;
        alert('Could not place order: ' + (err.error?.message || 'Unknown error'));
      }
    });
  }
}
