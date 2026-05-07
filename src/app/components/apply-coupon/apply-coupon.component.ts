import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { CouponService } from '../../services/coupon.service';
import { CouponValidationResponse } from '../../models/models';

@Component({
  selector: 'app-apply-coupon',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  template: `<div class="coupon-container">
  <!-- Header -->
  <div class="coupon-header">
    <h3><mat-icon>local_offer</mat-icon> Code de Réduction</h3>
  </div>

  <!-- Message d'erreur/succès -->
  <div *ngIf="message" [ngClass]="'alert alert-' + messageType" class="alert-message" role="alert">
    {{ message }}
  </div>

  <!-- Formulaire de coupon -->
  <form [formGroup]="couponForm" (ngSubmit)="applyCoupon()" class="coupon-form">
    <div class="input-group">
      <input
        type="text"
        class="coupon-input"
        placeholder="Entrez votre code de réduction"
        formControlName="code"
        [disabled]="loading || couponApplied$"
        maxlength="50"
      />
      <button
        type="submit"
        class="btn btn-apply"
        [disabled]="loading || couponForm.invalid || couponApplied$"
      >
        <span class="btn-content" *ngIf="!loading && !couponApplied$">
          <mat-icon>sell</mat-icon>
          Appliquer
        </span>
        <span class="btn-content" *ngIf="loading">
          <mat-icon>hourglass_top</mat-icon>
          Vérification...
        </span>
        <span class="btn-content" *ngIf="couponApplied$ && validationResponse?.isValid">
          <mat-icon>check_circle</mat-icon>
          Appliqué
        </span>
      </button>
    </div>

    <!-- Validation messages -->
    <div *ngIf="couponForm.get('code')?.invalid && couponForm.get('code')?.touched" class="form-error">
      <small *ngIf="couponForm.get('code')?.hasError('required')">Le code est obligatoire</small>
      <small *ngIf="couponForm.get('code')?.hasError('minlength')">Le code doit contenir au moins 3 caractères</small>
    </div>
  </form>

  <!-- Détails du coupon appliqué -->
  <div *ngIf="validationResponse && validationResponse.isValid" class="coupon-applied-details">
    <hr />
    <div class="discount-info">
      <div class="discount-row">
        <span class="discount-label">Réduction appliquée:</span>
        <span class="discount-value">-{{ getDiscountAmount() | currency }}</span>
      </div>
      <div class="discount-row highlight">
        <span class="discount-label"><strong>Total après réduction:</strong></span>
        <span class="discount-value"><strong>{{ getFinalTotal() | currency }}</strong></span>
      </div>
    </div>

    <!-- Bouton pour réinitialiser -->
    <button type="button" class="btn btn-reset" (click)="resetCoupon()" [disabled]="loading">
      Retirer le coupon
    </button>
  </div>

  <!-- Coupon Code Display -->
  <div *ngIf="couponApplied$ && validationResponse && validationResponse.coupon" class="coupon-code-badge">
    <span class="code-badge">{{ validationResponse.coupon.code }}</span>
  </div>
</div>`,
  styles: [`
.coupon-container {
  background: linear-gradient(180deg, #ffffff, #fbfdff);
  border: 1px solid var(--shop-border);
  border-radius: 24px;
  padding: 22px;
  margin: 20px 0;
  box-shadow: var(--shop-shadow-sm);
  transition: all 0.3s ease;
}

.coupon-container:hover {
  border-color: rgba(45, 104, 196, 0.2);
  box-shadow: var(--shop-shadow-md);
}

.coupon-header {
  margin-bottom: 15px;
}

.coupon-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--shop-text);
  display: flex;
  align-items: center;
  gap: 10px;
}

.coupon-header mat-icon {
  color: var(--shop-primary);
}

.alert-message {
  padding: 12px 15px;
  border-radius: 8px;
  margin-bottom: 15px;
  font-size: 14px;
  animation: slideIn 0.3s ease;
}

.alert-success {
  background-color: rgba(34, 197, 94, 0.1);
  color: #166534;
  border: 1px solid rgba(34, 197, 94, 0.18);
}

.alert-error {
  background-color: rgba(220, 38, 38, 0.08);
  color: #991b1b;
  border: 1px solid rgba(220, 38, 38, 0.18);
}

.alert-info {
  background-color: rgba(45, 104, 196, 0.08);
  color: var(--shop-primary);
  border: 1px solid rgba(45, 104, 196, 0.18);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.coupon-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.input-group {
  display: flex;
  gap: 10px;
  align-items: stretch;
}

.coupon-input {
  flex: 1;
  padding: 12px 15px;
  border: 1px solid rgba(100, 116, 139, 0.22);
  border-radius: 14px;
  font-size: 16px;
  transition: all 0.3s ease;
  background: white;
  font-weight: 500;
  letter-spacing: 0.5px;
}

.coupon-input:focus {
  outline: none;
  border-color: var(--shop-primary);
  box-shadow: 0 0 0 4px rgba(45, 104, 196, 0.12);
}

.coupon-input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
  color: #999;
}

.coupon-input::placeholder {
  color: #999;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-content {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-apply {
  background: linear-gradient(135deg, var(--shop-primary), #3d7be2);
  color: white;
  min-width: 140px;
}

.btn-apply:hover:not(:disabled) {
  box-shadow: 0 10px 22px rgba(45, 104, 196, 0.24);
}

.btn-apply:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  opacity: 0.6;
}

.btn-reset {
  background: linear-gradient(135deg, var(--shop-accent), #ff6a2a);
  color: white;
  width: 100%;
}

.btn-reset:hover:not(:disabled) {
  box-shadow: 0 10px 22px rgba(255, 69, 0, 0.22);
}

.btn-reset:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  opacity: 0.6;
}

.form-error {
  color: #991b1b;
  font-size: 12px;
  margin-top: 5px;
}

.form-error small {
  display: block;
  margin-top: 4px;
}

.coupon-applied-details {
  margin-top: 15px;
}

hr {
  border: none;
  border-top: 1px solid #e0e0e0;
  margin: 12px 0;
}

.discount-info {
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 12px;
}

.discount-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 14px;
}

.discount-row.highlight {
  background-color: #f0f8ff;
  padding: 12px;
  margin: 8px -15px -15px -15px;
  border-radius: 0 0 8px 8px;
  border-top: 1px solid #e0e0e0;
}

.discount-label {
  color: #555;
  font-weight: 500;
}

.discount-value {
  color: #ea4335;
  font-weight: 600;
  font-size: 16px;
}

.discount-row.highlight .discount-value {
  color: #0d652d;
  font-size: 18px;
}

.coupon-code-badge {
  display: flex;
  justify-content: center;
  margin-top: 15px;
}

.code-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 1px;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

@media (max-width: 768px) {
  .coupon-container {
    padding: 15px;
    margin: 15px 0;
  }

  .input-group {
    flex-direction: column;
  }

  .btn-apply {
    width: 100%;
  }

  .discount-row {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 480px) {
  .coupon-container {
    padding: 12px;
    margin: 10px 0;
  }

  .coupon-header h3 {
    font-size: 16px;
  }

  .coupon-input {
    font-size: 14px;
    padding: 10px 12px;
  }

  .btn {
    padding: 10px 16px;
    font-size: 13px;
  }
}
  `]
})
export class ApplyCouponComponent implements OnInit {
  @Input() cartTotal: number = 0;
  @Input() productIds: number[] = [];
  @Input() categoryIds: number[] = [];
  @Output() couponApplied = new EventEmitter<CouponValidationResponse>();

  couponForm: FormGroup;
  loading = false;
  message = '';
  messageType: 'success' | 'error' | 'info' = 'info';
  validationResponse: CouponValidationResponse | null = null;
  couponApplied$ = false;

  constructor(
    private fb: FormBuilder,
    private couponService: CouponService
  ) {
    this.couponForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]]
    });
  }

  ngOnInit(): void {}

  /**
   * Applique le coupon
   */
  applyCoupon(): void {
    if (this.couponForm.invalid) {
      this.showMessage('Veuillez entrer un code valide', 'error');
      return;
    }

    const couponCode = this.couponForm.get('code')?.value?.toUpperCase();
    this.loading = true;
    this.message = '';

    this.couponService.validateCouponForCheckout(
      couponCode,
      this.cartTotal,
      this.productIds,
      this.categoryIds
    ).subscribe({
      next: (response: any) => {
        this.loading = false;
        this.validationResponse = response;

        // Check for both 'isValid' and 'valid'
        const isValid = response.isValid || response.valid;

        if (isValid) {
          this.showMessage('✓ ' + (response.message || 'Coupon appliqué'), 'success');
          this.couponApplied$ = true;
          this.couponApplied.emit(response);
        } else {
          this.showMessage('✗ ' + (response.message || 'Code invalide'), 'error');
          this.couponApplied$ = false;
        }
      },
      error: (error) => {
        this.loading = false;
        this.showMessage('Erreur lors de la validation du coupon', 'error');
        this.couponApplied$ = false;
      }
    });
  }

  /**
   * Réinitialise le coupon
   */
  resetCoupon(): void {
    this.couponForm.reset();
    this.validationResponse = null;
    this.couponApplied$ = false;
    this.message = '';
  }

  /**
   * Affiche un message
   */
  private showMessage(msg: string, type: 'success' | 'error' | 'info'): void {
    this.message = msg;
    this.messageType = type;

    // Auto-hide message after 5 seconds
    setTimeout(() => {
      if (this.messageType === 'error' || this.messageType === 'success') {
        this.message = '';
      }
    }, 5000);
  }

  /**
   * Vérifie si le coupon est appliqué
   */
  isCouponApplied(): boolean {
    return this.couponApplied$ && (this.validationResponse?.isValid === true || (this.validationResponse as any)?.valid === true);
  }

  /**
   * Récupère le montant de réduction
   */
  getDiscountAmount(): number {
    const val = this.validationResponse as any;
    if (val && (val.isValid || val.valid)) {
      if (val.coupon) {
        const couponValue = Number(val.coupon.value) || 0;
        if (val.coupon.discountType === 'PERCENTAGE') {
          return (this.cartTotal * couponValue) / 100;
        } else if (val.coupon.discountType === 'FIXED') {
          return Math.min(couponValue, this.cartTotal);
        }
      }
      return Number(val.discountAmount) || 0;
    }
    return 0;
  }

  /**
   * Récupère le total final
   */
  getFinalTotal(): number {
    return this.validationResponse?.finalTotal || this.cartTotal;
  }
}
