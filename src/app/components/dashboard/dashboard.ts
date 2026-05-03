import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';
import { DashboardService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatGridListModule, MatCardModule, MatIconModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  private authService = inject(AuthService);
  private dashboardService = inject(DashboardService);

  user = this.authService.currentUser;
  stats: any = null;

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    const role = this.user()?.role;
    if (role === 'ADMIN') {
      this.dashboardService.getAdminStats().subscribe(s => this.stats = s);
    } else if (role === 'SELLER') {
      this.dashboardService.getSellerStats().subscribe(s => this.stats = s);
    } else if (role === 'CUSTOMER') {
      this.dashboardService.getCustomerStats().subscribe(s => this.stats = s);
    }
  }
}
