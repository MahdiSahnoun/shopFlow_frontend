import { HttpClient } from '@angular/common/http';
import { Injectable, inject, effect } from '@angular/core';
import { Observable, map, BehaviorSubject, tap } from 'rxjs';
import { Product, Category, Cart, Order, User, Address } from '../models/models';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

@Injectable({ providedIn: 'root' })
export class AddressService {
  private apiUrl = `${environment.apiUrl}/addresses`;
  constructor(private http: HttpClient) {}

  getAddresses(customerId: number): Observable<Address[]> {
    return this.http.get<Address[]>(`${this.apiUrl}?customerId=${customerId}`);
  }

  createAddress(customerId: number, address: Address): Observable<Address> {
    return this.http.post<Address>(`${this.apiUrl}?customerId=${customerId}`, address);
  }

  updateAddress(id: number, address: Address): Observable<Address> {
    return this.http.put<Address>(`${this.apiUrl}/${id}`, address);
  }

  deleteAddress(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private apiUrl = `${environment.apiUrl}/products`;
  constructor(private http: HttpClient) {}
  getProducts(): Observable<Product[]> { 
    return this.http.get<PageResponse<Product>>(this.apiUrl).pipe(
      map(response => response.content)
    ); 
  }
  searchProducts(query: string): Observable<Product[]> {
    return this.http.get<PageResponse<Product>>(`${this.apiUrl}/search?query=${query}`).pipe(
      map(response => response.content)
    );
  }
  getProductsByCategory(categoryId: number): Observable<Product[]> {
    return this.http.get<PageResponse<Product>>(`${this.apiUrl}/category/${categoryId}`).pipe(
      map(response => response.content)
    );
  }
  getProduct(id: number): Observable<Product> { return this.http.get<Product>(`${this.apiUrl}/${id}`); }
  createProduct(product: Product): Observable<Product> { return this.http.post<Product>(this.apiUrl, product); }
  updateProduct(id: number, product: Product): Observable<Product> { return this.http.put<Product>(`${this.apiUrl}/${id}`, product); }
  deleteProduct(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private apiUrl = `${environment.apiUrl}/orders`;
  constructor(private http: HttpClient) {}
  getOrders(): Observable<Order[]> { return this.http.get<Order[]>(this.apiUrl); }
  getMyOrders(customerId: number): Observable<Order[]> { 
    return this.http.get<any>(`${this.apiUrl}/my?customerId=${customerId}`).pipe(
      map(response => response.content || response)
    ); 
  }
  getSellerOrders(sellerId: number): Observable<Order[]> {
    return this.http.get<any>(`${this.apiUrl}/seller/${sellerId}`).pipe(
      map(response => response.content || response)
    );
  }
  getOrdersByDate(date: string): Observable<Order[]> {
    return this.http.get<any>(`${this.apiUrl}/by-date?date=${date}`).pipe(
      map(response => response.content || response)
    );
  }
  getSellerOrdersByDate(sellerId: number, date: string): Observable<Order[]> {
    return this.http.get<any>(`${this.apiUrl}/seller/${sellerId}/by-date?date=${date}`).pipe(
      map(response => response.content || response)
    );
  }
  getTodayOrders(sellerId?: number): Observable<Order[]> {
    const url = sellerId ? `${this.apiUrl}/today?sellerId=${sellerId}` : `${this.apiUrl}/today`;
    return this.http.get<any>(url).pipe(
      map(response => response.content || response)
    );
  }
  placeOrder(order: { customerId: number; deliveryAddressId: number; paymentMethod: string; couponCode?: string; items?: any[] }): Observable<Order> {
    let url = `${this.apiUrl}?customerId=${order.customerId}&deliveryAddressId=${order.deliveryAddressId}&paymentMethod=${order.paymentMethod}`;
    if (order.couponCode) {
      url += `&couponCode=${order.couponCode}`;
    }
    const body = order.items ? { items: order.items } : {};
    return this.http.post<Order>(url, body);
  }
  updateStatus(id: number, status: string): Observable<Order> { return this.http.put<Order>(`${this.apiUrl}/${id}/status?newStatus=${status}`, {}); }
  confirmPayment(id: number): Observable<Order> { return this.http.put<Order>(`${this.apiUrl}/${id}/confirm-payment`, {}); }
  deleteOrder(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
  updateOrder(id: number, order: Partial<Order>): Observable<Order> { return this.http.put<Order>(`${this.apiUrl}/${id}`, order); }
  cancelOrder(id: number): Observable<void> { return this.http.put<void>(`${this.apiUrl}/${id}/cancel`, {}); }
  reduceProductStock(productId: number, quantity: number): Observable<Product> { 
    return this.http.put<Product>(`${this.apiUrl}/product/${productId}/reduce-stock?quantity=${quantity}`, {}); 
  }
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private apiUrl = `${environment.apiUrl}/cart`;
  private cartItemCountSubject = new BehaviorSubject<number>(0);
  cartItemCount$ = this.cartItemCountSubject.asObservable();
  private authService = inject(AuthService);

  constructor(private http: HttpClient) {
    // React to user changes
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.updateCartCount();
      } else {
        this.cartItemCountSubject.next(0);
      }
    });
  }
  
  private get customerId(): number {
    const user = this.authService.currentUser();
    return user?.id || 1;
  }
  
  getCart(): Observable<Cart> { 
    return this.http.get<Cart>(`${this.apiUrl}?customerId=${this.customerId}`); 
  }

  updateCartCount() {
    this.getCart().subscribe({
      next: (cart) => {
        this.updateCountFromCart(cart);
      },
      error: (err) => {
        console.error('Error updating cart count:', err);
        this.cartItemCountSubject.next(0);
      }
    });
  }

  private updateCountFromCart(cart: Cart) {
    if (cart && cart.items) {
      const count = cart.items.reduce((acc, item) => acc + (Number(item.quantite) || 0), 0);
      console.log('Cart count updated:', count);
      this.cartItemCountSubject.next(count);
    } else {
      this.cartItemCountSubject.next(0);
    }
  }
  
  addToCart(productId: number, quantite: number): Observable<Cart> { 
    return this.http.post<Cart>(`${this.apiUrl}/items?customerId=${this.customerId}`, {
      productId: productId,
      quantite: quantite,
      prixUnitaire: 0 
    }).pipe(
      tap((cart) => {
        console.log('Product added to cart, updating count from response...');
        this.updateCountFromCart(cart);
      })
    ); 
  }
  
  removeFromCart(itemId: number): Observable<void> { 
    return this.http.delete<void>(`${this.apiUrl}/items/${itemId}?customerId=${this.customerId}`).pipe(
      tap(() => {
        console.log('Item removed from cart, updating count...');
        this.updateCartCount();
      })
    ); 
  }

  /**
   * Applique un coupon au panier côté serveur et renvoie le panier et la validation
   */
  applyCoupon(couponCode: string): Observable<{ cart: Cart; couponValidation: any }>{
    return this.http.post<any>(`${this.apiUrl}/coupon?customerId=${this.customerId}&couponCode=${encodeURIComponent(couponCode)}`, {});
  }
}

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private apiUrl = `${environment.apiUrl}/categories`;
  constructor(private http: HttpClient) {}
  getCategories(): Observable<Category[]> { 
    return this.http.get<Category[]>(this.apiUrl); 
  }
  createCategory(category: Category): Observable<Category> { return this.http.post<Category>(this.apiUrl, category); }
  updateCategory(id: number, category: Category): Observable<Category> { return this.http.put<Category>(`${this.apiUrl}/${id}`, category); }
  deleteCategory(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class CouponService {
  private apiUrl = `${environment.apiUrl}/coupons`;
  constructor(private http: HttpClient) {}
  getCoupons(): Observable<any[]> { 
    return this.http.get<any>(this.apiUrl).pipe(
      map(response => {
        if (response && response.content) return response.content;
        if (Array.isArray(response)) return response;
        return [];
      })
    ); 
  }
  createCoupon(coupon: any): Observable<any> { return this.http.post<any>(this.apiUrl, coupon); }
  updateCoupon(id: number, coupon: any): Observable<any> { return this.http.put<any>(`${this.apiUrl}/${id}`, coupon); }
  deleteCoupon(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private api = `${environment.apiUrl}/dashboard`;
  constructor(private http: HttpClient) {}
  getAdminStats(): Observable<any> { return this.http.get<any>(`${this.api}/admin`); }
  getSellerStats(sellerId: number): Observable<any> { return this.http.get<any>(`${this.api}/seller?sellerId=${sellerId}`); }
  getCustomerStats(customerId: number): Observable<any> { return this.http.get<any>(`${this.api}/customer?customerId=${customerId}`); }
}
