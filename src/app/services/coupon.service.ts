import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Coupon, CouponValidationResponse } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CouponService {
  private apiUrl = `${environment.apiUrl}/coupons`;

  constructor(private http: HttpClient) {}

  /**
   * Récupère tous les coupons (ADMIN)
   */
  getAllCoupons(page: number = 0, size: number = 10): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}`, { params });
  }

  /**
   * Récupère tous les coupons actifs
   */
  getActiveCoupons(page: number = 0, size: number = 10): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/active`, { params });
  }

  /**
   * Crée un nouveau coupon (ADMIN/SELLER)
   */
  createCoupon(coupon: Coupon): Observable<Coupon> {
    return this.http.post<Coupon>(`${this.apiUrl}`, coupon);
  }

  /**
   * Récupère un coupon par ID (ADMIN)
   */
  getCouponById(id: number): Observable<Coupon> {
    return this.http.get<Coupon>(`${this.apiUrl}/${id}`);
  }

  /**
   * Récupère un coupon par code
   */
  getCouponByCode(code: string): Observable<Coupon> {
    return this.http.get<Coupon>(`${this.apiUrl}/code/${code}`);
  }

  /**
   * Valide qu'un coupon existe et est valide
   */
  validateCoupon(code: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/validate/${code}`);
  }

  /**
   * Valide un coupon au checkout avec calcul de réduction
   * @param code Code du coupon
   * @param cartTotal Total du panier
   * @param productIds IDs des produits
   * @param categoryIds IDs des catégories
   * @return CouponValidationResponse avec montant de réduction et total final
   */
  validateCouponForCheckout(
    code: string,
    cartTotal: number,
    productIds: number[] = [],
    categoryIds: number[] = []
  ): Observable<CouponValidationResponse> {
    let params = new HttpParams()
      .set('code', code)
      .set('cartTotal', cartTotal.toString());

    if (productIds && productIds.length > 0) {
      productIds.forEach(id => params = params.append('productIds', id.toString()));
    }

    if (categoryIds && categoryIds.length > 0) {
      categoryIds.forEach(id => params = params.append('categoryIds', id.toString()));
    }

    return this.http.post<CouponValidationResponse>(`${this.apiUrl}/validate-checkout`, null, { params });
  }

  /**
   * Met à jour un coupon (ADMIN)
   */
  updateCoupon(id: number, coupon: Coupon): Observable<Coupon> {
    return this.http.put<Coupon>(`${this.apiUrl}/${id}`, coupon);
  }

  /**
   * Désactive un coupon (ADMIN)
   */
  deactivateCoupon(id: number): Observable<Coupon> {
    return this.http.put<Coupon>(`${this.apiUrl}/${id}/deactivate`, null);
  }

  /**
   * Supprime un coupon (ADMIN)
   */
  deleteCoupon(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Récupère les coupons expirés (ADMIN)
   */
  getExpiredCoupons(page: number = 0, size: number = 10): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/expired`, { params });
  }
}
