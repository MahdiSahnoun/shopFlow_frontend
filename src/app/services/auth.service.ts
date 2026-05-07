import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthResponse, User, Role } from '../models/models';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private api = `${environment.apiUrl}/auth`;
  currentUser = signal<User | null>(this.getUserFromStorage());

  constructor(private http: HttpClient, private router: Router) {}

  login(loginRequest: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.api}/login`, loginRequest).pipe(
      tap(response => {
        this.saveAuthData(response);
      })
    );
  }

  register(registerRequest: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.api}/register`, registerRequest).pipe(
      tap(response => {
        this.saveAuthData(response);
      })
    );
  }

  private saveAuthData(response: AuthResponse) {
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    this.currentUser.set(response.user);
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  hasRole(role: Role): boolean {
    const user = this.currentUser();
    return user?.role === role;
  }

  private getUserFromStorage(): User | null {
    const userJson = localStorage.getItem('user');
    if (!userJson) return null;
    try {
      return JSON.parse(userJson);
    } catch (e) {
      console.error('Error parsing user from storage', e);
      localStorage.removeItem('user');
      return null;
    }
  }
}
