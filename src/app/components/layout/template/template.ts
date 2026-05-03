import { Component, computed, inject } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthService } from '../../../services/auth.service';
import { CartService } from '../../../services/api.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-template',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet, 
    RouterLink, 
    MatIconModule, 
    MatMenuModule, 
    MatSidenavModule, 
    MatToolbarModule, 
    MatListModule, 
    MatButtonModule, 
    MatDividerModule,
    MatBadgeModule
  ],
  templateUrl: './template.html',
  styleUrl: './template.css',
})
export class Template {
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private router = inject(Router);

  user = this.authService.currentUser;
  cartCount$ = this.cartService.cartItemCount$;
  
  isAdmin = computed(() => this.user()?.role === 'ADMIN');
  isSeller = computed(() => this.user()?.role === 'SELLER');
  isCustomer = computed(() => this.user()?.role === 'CUSTOMER');

  logout() {
    this.authService.logout();
  }
}
