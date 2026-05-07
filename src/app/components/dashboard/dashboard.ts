import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';
import { DashboardService, OrderService, CategoryService, ProductService, AddressService } from '../../services/api.service';
import { UserService } from '../../services/user.service';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType, ChartOptions } from 'chart.js';
import { Order, Category, Product, Role, User, Address } from '../../models/models';
import { forkJoin, of, map, switchMap } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatGridListModule, MatCardModule, MatIconModule, BaseChartDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  private authService = inject(AuthService);
  private dashboardService = inject(DashboardService);
  private orderService = inject(OrderService);
  private categoryService = inject(CategoryService);
  private productService = inject(ProductService);
  private userService = inject(UserService);
  private addressService = inject(AddressService);

  user = this.authService.currentUser;
  stats: any = null;
  categories: Category[] = [];
  products: Product[] = [];
  orders: Order[] = [];

  // Chart Data
  categoryChartData = signal<ChartData<'doughnut' | 'pie'>>({ labels: [], datasets: [] });
  subCategoryChartData = signal<ChartData<'pie' | 'doughnut'>>({ labels: [], datasets: [] });
  monthlyChartData = signal<ChartData<'bar' | 'line'>>({ labels: [], datasets: [] });
  yearlyChartData = signal<ChartData<'bar' | 'line'>>({ labels: [], datasets: [] });
  usersChartData = signal<ChartData<'bar'>>({ labels: [], datasets: [] });
  sellersChartData = signal<ChartData<'bar'>>({ labels: [], datasets: [] });
  orderStatusChartData = signal<ChartData<'doughnut'>>({ labels: [], datasets: [] });
  customerCityChartData = signal<ChartData<'pie'>>({ labels: [], datasets: [] });
  sellerCityChartData = signal<ChartData<'pie'>>({ labels: [], datasets: [] });

  // Visibility computed signals
  hasCategoryData = computed(() => {
    const data = this.categoryChartData().datasets[0]?.data;
    return (data?.length ?? 0) > 0 && data?.some(v => (v as number) > 0);
  });
  hasSubCategoryData = computed(() => {
    const data = this.subCategoryChartData().datasets[0]?.data;
    return (data?.length ?? 0) > 0 && data?.some(v => (v as number) > 0);
  });
  hasMonthlyData = computed(() => {
    const data = this.monthlyChartData().datasets[0]?.data;
    return (data?.length ?? 0) > 0 && data?.some(v => (v as number) > 0);
  });
  hasYearlyData = computed(() => {
    const data = this.yearlyChartData().datasets[0]?.data;
    return (data?.length ?? 0) > 0 && data?.some(v => (v as number) > 0);
  });
  hasUsersData = computed(() => (this.usersChartData().datasets[0]?.data.length ?? 0) > 0);
  hasSellersData = computed(() => (this.sellersChartData().datasets[0]?.data.length ?? 0) > 0);
  hasOrderStatusData = computed(() => {
    const data = this.orderStatusChartData().datasets[0]?.data;
    return (data?.length ?? 0) > 0 && data?.some(v => (v as number) > 0);
  });
  hasCustomerCityData = computed(() => (this.customerCityChartData().labels?.length ?? 0) > 0);
  hasSellerCityData = computed(() => (this.sellerCityChartData().labels?.length ?? 0) > 0);

  chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          usePointStyle: true,
          padding: 20,
          font: { size: 12 }
        }
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#f8fafc',
        bodyColor: '#f8fafc',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 12,
        displayColors: true
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#64748b', font: { size: 11 } }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#64748b', font: { size: 11 } }
      }
    }
  };

  pieChartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          usePointStyle: true,
          padding: 20,
          font: { size: 12 }
        }
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#f8fafc',
        bodyColor: '#f8fafc',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 12,
        displayColors: true
      }
    }
    // No scales for radial charts
  };

  kpiChartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: { y: { display: false }, x: { display: false } },
    elements: { bar: { borderRadius: 4 } }
  };

  ngOnInit() {
    this.loadInitialData();
  }

  loadInitialData() {
    const rawRole = this.user()?.role;
    const userId = this.user()?.id;

    if (!rawRole || !userId) {
      console.warn('Dashboard: Missing user role or ID');
      return;
    }

    const role = rawRole.toUpperCase();

    // Load basic stats
    if (role === 'ADMIN') {
      this.dashboardService.getAdminStats().subscribe(s => this.stats = s);
      this.loadAdminCityStats();
    } else if (role === 'SELLER') {
      this.dashboardService.getSellerStats(userId).subscribe(s => this.stats = s);
    } else if (role === 'CUSTOMER') {
      this.dashboardService.getCustomerStats(userId).subscribe(s => this.stats = s);
    }

    // Load data for charts
    forkJoin({
      categories: this.categoryService.getCategories().pipe(catchError(() => of([]))),
      products: this.productService.getProducts().pipe(catchError(() => of([]))),
      orders: this.loadOrdersByRole(role, userId).pipe(catchError(() => of([])))
    }).subscribe(({ categories, products, orders }) => {
      this.categories = this.flattenCategories(categories || []);
      this.products = products || [];
      this.orders = orders || [];
      
      console.log(`Dashboard: Loaded ${this.orders.length} orders, ${this.categories.length} categories (flattened)`);
      
      this.processChartData(role);
      
      if (role === 'ADMIN') {
        this.processAdminKPICharts();
      }
    });
  }

  flattenCategories(categories: Category[]): Category[] {
    const flat: Category[] = [];
    const traverse = (cats: Category[]) => {
      cats.forEach(c => {
        flat.push(c);
        if (c.sousCategories && c.sousCategories.length > 0) {
          traverse(c.sousCategories);
        }
      });
    };
    traverse(categories);
    return flat;
  }

  loadOrdersByRole(role: string, userId: number) {
    if (role === 'ADMIN') return this.orderService.getOrders();
    if (role === 'SELLER') return this.orderService.getSellerOrders(userId);
    return this.orderService.getMyOrders(userId);
  }

  processChartData(role: string) {
    this.processCategoryStats(role);
    
    if (role === 'CUSTOMER') {
      this.processMonthlyStats('Amount Paid ($)', '#7C3AED');
    } else if (role === 'SELLER') {
      this.processMonthlyStats('Orders Count', '#06B6D4');
      this.processYearlyProfitStats();
      this.processOrderStatusStats();
    } else if (role === 'ADMIN') {
      this.processMonthlyStats('Platform Revenue ($)', '#EC4899');
    }
  }

  processCategoryStats(role: string) {
    const catCount: Record<string, number> = {};
    const subCatCount: Record<string, number> = {};
    const categoryMap = new Map(this.categories.map(c => [c.id, c]));

    const getParentCategory = (catId: number): Category | undefined => {
      const cat = categoryMap.get(catId);
      if (!cat || !cat.parentId) return cat;
      // Recursively find parent or just use one level for demo
      return categoryMap.get(cat.parentId) || cat;
    };

    if (this.orders && this.orders.length > 0) {
      this.orders.forEach(order => {
        if (!order.items) return;
        order.items.forEach(item => {
          const product = this.products.find(p => p.id === item.productId);
          if (product && product.categories && product.categories.length > 0) {
            product.categories.forEach(catId => {
              const mainCategory = getParentCategory(catId);
              if (mainCategory && mainCategory.nom) {
                catCount[mainCategory.nom] = (catCount[mainCategory.nom] || 0) + item.quantite;
              }
              const subCategory = categoryMap.get(catId);
              if (subCategory && subCategory.nom && subCategory.parentId) {
                subCatCount[subCategory.nom] = (subCatCount[subCategory.nom] || 0) + item.quantite;
              }
            });
          }
        });
      });
    }

    // If no data from orders, use inventory data (products per category)
    if (Object.keys(catCount).length === 0 && this.products.length > 0) {
      this.products.forEach(product => {
        if (product.categories && product.categories.length > 0) {
          product.categories.forEach(catId => {
            const mainCategory = getParentCategory(catId);
            if (mainCategory && mainCategory.nom) {
              catCount[mainCategory.nom] = (catCount[mainCategory.nom] || 0) + 1;
            }
            const subCategory = categoryMap.get(catId);
            if (subCategory && subCategory.nom && subCategory.parentId) {
              subCatCount[subCategory.nom] = (subCatCount[subCategory.nom] || 0) + 1;
            }
          });
        }
      });
    }

    // If still empty, use category list from DB
    if (Object.keys(catCount).length === 0 && this.categories.length > 0) {
      this.categories.forEach(c => {
        if (!c.parentId) catCount[c.nom] = 0;
        else subCatCount[c.nom] = 0;
      });
    }

    this.categoryChartData.set({
      labels: Object.keys(catCount),
      datasets: [{ 
        data: Object.values(catCount), 
        backgroundColor: ['#7C3AED', '#06B6D4', '#EC4899', '#3B82F6', '#8B5CF6', '#F43F5E'],
        borderWidth: 0,
        hoverOffset: 15
      }]
    });

    this.subCategoryChartData.set({
      labels: Object.keys(subCatCount),
      datasets: [{ 
        data: Object.values(subCatCount), 
        backgroundColor: ['#3B82F6', '#EC4899', '#06B6D4', '#7C3AED', '#6366F1', '#10B981'],
        borderWidth: 0,
        hoverOffset: 15
      }]
    });
  }


  processMonthlyStats(label: string, color: string) {
    const monthlyData: Record<string, number> = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const now = new Date();
    const last12Months: string[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = months[d.getMonth()];
      last12Months.push(key);
      monthlyData[key] = 0;
    }

    if (this.orders && this.orders.length > 0) {
      this.orders.forEach(order => {
        const d = new Date(order.dateCommande);
        const key = months[d.getMonth()];
        if (monthlyData.hasOwnProperty(key)) {
          if (label.includes('$')) {
            monthlyData[key] += order.total || order.totalTTC || 0;
          } else {
            monthlyData[key] += 1;
          }
        }
      });
    }

    this.monthlyChartData.set({
      labels: Object.keys(monthlyData),
      datasets: [{ 
        data: Object.values(monthlyData), 
        label: label, 
        backgroundColor: color + '44', // add transparency
        borderColor: color,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: color,
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: color
      }]
    });
  }

  processYearlyProfitStats() {
    const years = ['2022', '2023', '2024', '2025', '2026'];
    const yearlyData: Record<string, number> = {};
    years.forEach(y => yearlyData[y] = 0);

    if (this.orders && this.orders.length > 0) {
      this.orders.forEach(order => {
        const year = new Date(order.dateCommande).getFullYear().toString();
        if (yearlyData.hasOwnProperty(year)) {
          yearlyData[year] += (order.total || order.totalTTC || 0);
        }
      });
    }

    this.yearlyChartData.set({
      labels: Object.keys(yearlyData),
      datasets: [{ 
        data: Object.values(yearlyData), 
        label: 'Yearly Profit ($)', 
        backgroundColor: '#7C3AED',
        borderRadius: 8
      }]
    });
  }

  processOrderStatusStats() {
    let paid = 0;
    let pending = 0;

    if (this.orders && this.orders.length > 0) {
      this.orders.forEach(order => {
        if (order.isPaid) {
          paid++;
        } else {
          pending++;
        }
      });
    }

    this.orderStatusChartData.set({
      labels: ['Paid', 'Pending'],
      datasets: [{
        data: [paid, pending],
        backgroundColor: ['#10B981', '#F59E0B'],
        borderWidth: 0,
        hoverOffset: 15
      }]
    });
  }

  processAdminKPICharts() {
    // Labels for the last 7 days or similar
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    // In a real app, we'd fetch this historical data. 
    // Since the API only gives totals, we'll initialize with zeros for now 
    // to avoid using random static data.
    const usersData = labels.map(() => 0);
    const sellersData = labels.map(() => 0);

    this.usersChartData.set({
      labels: labels,
      datasets: [{ data: usersData, backgroundColor: '#06B6D4' }]
    });

    this.sellersChartData.set({
      labels: labels,
      datasets: [{ data: sellersData, backgroundColor: '#EC4899' }]
    });
  }

  loadAdminCityStats() {
    console.log('Loading admin city stats...');
    this.userService.getUsers().subscribe({
      next: (users) => {
        console.log('Got users for city stats:', users?.length || 0);
        this.processAdminCityStatsSimplified(users || []);
      },
      error: (err) => {
        console.error('Error loading admin city stats:', err);
      }
    });
  }

  processAdminCityStatsSimplified(users: User[]) {
    const customerCityCount: Record<string, number> = {};
    const sellerCityCount: Record<string, number> = {};
    
    users.forEach(user => {
      if (user.role === Role.ADMIN) return;
      
      const city = user.ville || 'Unknown';
      
      if (user.role === Role.CUSTOMER) {
        customerCityCount[city] = (customerCityCount[city] || 0) + 1;
      } else if (user.role === Role.SELLER) {
        sellerCityCount[city] = (sellerCityCount[city] || 0) + 1;
      }
    });

    const customerCities = Object.keys(customerCityCount);
    const sellerCities = Object.keys(sellerCityCount);
    
    if (customerCities.length > 0) {
      this.customerCityChartData.set({
        labels: customerCities,
        datasets: [{
          data: Object.values(customerCityCount),
          backgroundColor: this.generateColors(customerCities.length),
          borderWidth: 0,
          hoverOffset: 15
        }]
      });
    }

    if (sellerCities.length > 0) {
      this.sellerCityChartData.set({
        labels: sellerCities,
        datasets: [{
          data: Object.values(sellerCityCount),
          backgroundColor: this.generateColors(sellerCities.length),
          borderWidth: 0,
          hoverOffset: 15
        }]
      });
    }
  }

  processAdminCityStats(userWithAddresses: { user: User, addresses: Address[] }[]) {
    // This method is now legacy, using processAdminCityStatsSimplified
  }

  generateColors(count: number): string[] {
    const colors = ['#7C3AED', '#06B6D4', '#EC4899', '#3B82F6', '#8B5CF6', '#F43F5E', '#10B981', '#F59E0B'];
    return Array.from({ length: count }, (_, i) => colors[i % colors.length]);
  }
}
