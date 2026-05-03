import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { CouponService } from '../../services/coupon.service';
import { Coupon, CouponScope, DiscountType } from '../../models/models';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-coupon-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  templateUrl: './coupon-management.component.html',
  styleUrls: ['./coupon-management.component.css']
})
export class CouponManagementComponent implements OnInit {
  couponForm: FormGroup;
  coupons: Coupon[] = [];
  selectedCoupon: Coupon | null = null;
  loading = false;
  message = '';
  messageType: 'success' | 'error' | 'info' = 'info';
  showForm = false;
  isEditing = false;

  discountTypes = Object.values(DiscountType);
  couponScopes = Object.values(CouponScope);

  currentPage = 0;
  pageSize = 10;
  totalElements = 0;

  constructor(
    private fb: FormBuilder,
    private couponService: CouponService,
    private authService: AuthService
  ) {
    this.couponForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadCoupons();
  }

  /**
   * Crée le formulaire
   */
  private createForm(): FormGroup {
    return this.fb.group({
      code: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      description: ['', [Validators.required, Validators.maxLength(500)]],
      discountType: ['PERCENTAGE', Validators.required],
      value: ['', [Validators.required, Validators.min(0.01)]],
      scope: ['GLOBAL', Validators.required],
      minOrderAmount: ['0', Validators.min(0)],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      maxUsage: ['', Validators.min(1)],
      productIds: [[]],
      categoryIds: [[]]
    });
  }

  /**
   * Charge les coupons
   */
  loadCoupons(): void {
    this.loading = true;
    this.couponService.getAllCoupons(this.currentPage, this.pageSize).subscribe({
      next: (response: any) => {
        // Gère différents formats de réponse du backend
        if (response.content) {
          this.coupons = response.content || [];
          this.totalElements = response.totalElements || 0;
        } else if (Array.isArray(response)) {
          this.coupons = response;
          this.totalElements = response.length;
        } else {
          this.coupons = [];
          this.totalElements = 0;
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage('Erreur lors du chargement des coupons', 'error');
        console.error('Load coupons error:', error);
        this.loading = false;
      }
    });
  }

  /**
   * Affiche le formulaire de création
   */
  showCreateForm(): void {
    this.couponForm.reset();
    this.couponForm.patchValue({ scope: 'GLOBAL' });
    this.showForm = true;
    this.isEditing = false;
  }

  /**
   * Édite un coupon
   */
  editCoupon(coupon: Coupon): void {
    this.selectedCoupon = coupon;
    this.couponForm.patchValue({
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      value: coupon.value,
      scope: coupon.scope,
      minOrderAmount: coupon.minOrderAmount,
      startDate: this.formatDateForForm(coupon.startDate),
      endDate: this.formatDateForForm(coupon.endDate),
      maxUsage: coupon.maxUsage,
      productIds: coupon.productIds || [],
      categoryIds: coupon.categoryIds || []
    });
    this.showForm = true;
    this.isEditing = true;
  }

  /**
   * Formate la date pour le formulaire (datetime-local)
   */
  private formatDateForForm(dateValue: any): string {
    if (!dateValue) return '';
    
    const date = new Date(dateValue);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  /**
   * Sauvegarde le coupon
   */
  saveCoupon(): void {
    if (this.couponForm.invalid) {
      this.showMessage('Veuillez remplir correctement le formulaire', 'error');
      return;
    }

    const formValue = this.couponForm.value;
    const currentUser = this.authService.currentUser();
    
    // Helper function to format date for LocalDateTime (yyyy-MM-ddTHH:mm:ss)
    const formatDate = (date: any) => {
      if (!date) return null;
      const d = new Date(date);
      const pad = (n: number) => n.toString().padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
    };

    // Prépare les données pour le backend
    const coupon: any = {
      code: formValue.code?.toUpperCase() || '',
      description: formValue.description || '',
      discountType: formValue.discountType || 'PERCENTAGE',
      value: parseFloat(formValue.value) || 0,
      scope: formValue.scope || 'GLOBAL',
      minOrderAmount: formValue.minOrderAmount ? parseFloat(formValue.minOrderAmount) : 0,
      maxUsage: formValue.maxUsage ? parseInt(formValue.maxUsage) : null,
      startDate: formatDate(formValue.startDate),
      endDate: formatDate(formValue.endDate),
      productIds: formValue.productIds || [],
      categoryIds: formValue.categoryIds || [],
      isActive: true,
      createdBy: currentUser?.id || 1,
      createdByRole: currentUser?.role || 'ADMIN',
      sellerId: currentUser?.role === 'SELLER' ? currentUser.id : null
    };

    console.log('Sending coupon payload:', coupon);

    if (this.isEditing && this.selectedCoupon?.id) {
      this.couponService.updateCoupon(this.selectedCoupon.id, coupon).subscribe({
        next: () => {
          this.showMessage('Coupon mis à jour avec succès', 'success');
          this.loadCoupons();
          this.cancelForm();
        },
        error: (error) => {
          const message = error?.error?.message || 'Erreur lors de la mise à jour du coupon';
          this.showMessage(message, 'error');
          console.error('Update error:', error);
        }
      });
    } else {
      this.couponService.createCoupon(coupon).subscribe({
        next: () => {
          this.showMessage('Coupon créé avec succès', 'success');
          this.loadCoupons();
          this.cancelForm();
        },
        error: (error) => {
          const message = error?.error?.message || 'Erreur lors de la création du coupon';
          this.showMessage(message, 'error');
          console.error('Create error:', error);
        }
      });
    }
  }

  /**
   * Formate la date pour le backend
   */
  private formatDateForBackend(dateValue: any): string {
    if (!dateValue) return '';
    
    // Si c'est une chaîne datetime-local (format: "2026-05-02T13:00")
    if (typeof dateValue === 'string' && dateValue.includes('T')) {
      // Ajoute les secondes et la timezone Z si absentes
      const date = new Date(dateValue);
      return date.toISOString();
    }
    
    // Si c'est un objet Date
    if (dateValue instanceof Date) {
      return dateValue.toISOString();
    }
    
    return '';
  }

  /**
   * Désactive un coupon
   */
  deactivateCoupon(id?: number): void {
    if (!id) return;

    if (!confirm('Êtes-vous sûr de vouloir désactiver ce coupon?')) return;

    this.couponService.deactivateCoupon(id).subscribe({
      next: () => {
        this.showMessage('Coupon désactivé avec succès', 'success');
        this.loadCoupons();
      },
      error: () => {
        this.showMessage('Erreur lors de la désactivation du coupon', 'error');
      }
    });
  }

  /**
   * Supprime un coupon
   */
  deleteCoupon(id?: number): void {
    if (!id) return;

    if (!confirm('Êtes-vous sûr de vouloir supprimer ce coupon?')) return;

    this.couponService.deleteCoupon(id).subscribe({
      next: () => {
        this.showMessage('Coupon supprimé avec succès', 'success');
        this.loadCoupons();
      },
      error: () => {
        this.showMessage('Erreur lors de la suppression du coupon', 'error');
      }
    });
  }

  /**
   * Annule le formulaire
   */
  cancelForm(): void {
    this.showForm = false;
    this.couponForm.reset();
    this.selectedCoupon = null;
  }

  /**
   * Affiche un message
   */
  private showMessage(msg: string, type: 'success' | 'error' | 'info'): void {
    this.message = msg;
    this.messageType = type;

    setTimeout(() => {
      this.message = '';
    }, 5000);
  }

  /**
   * Change de page
   */
  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadCoupons();
  }

  /**
   * Récupère le label du scope
   */
  getScopeLabel(scope: string): string {
    const labels: { [key: string]: string } = {
      GLOBAL: 'Global',
      SELLER: 'Vendeur',
      PRODUCT: 'Produit',
      CATEGORY: 'Catégorie'
    };
    return labels[scope] || scope;
  }

  /**
   * Récupère le label du type de remise
   */
  getDiscountTypeLabel(type: string): string {
    return type === 'PERCENTAGE' ? '% Pourcentage' : 'Montant fixe';
  }
}
