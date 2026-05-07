import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { User } from '../models/models';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private api = `${environment.apiUrl}/users`;
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  getProfile(id: number): Observable<User> {
    return this.http.get<User>(`${this.api}/${id}`);
  }

  getUsers(): Observable<User[]> {
    return this.http.get<any>(this.api).pipe(
      map((response: any) => {
        if (response && response.content) return response.content;
        if (Array.isArray(response)) return response;
        return [];
      })
    );
  }

  updateProfile(id: number, userData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.api}/${id}`, userData).pipe(
      tap(updatedUser => {
        // Update the user in localStorage and AuthService signal
        const currentUser = this.authService.currentUser();
        if (currentUser && currentUser.id === id) {
          const newUser = { ...currentUser, ...updatedUser };
          localStorage.setItem('user', JSON.stringify(newUser));
          this.authService.currentUser.set(newUser);
        }
      })
    );
  }
}
