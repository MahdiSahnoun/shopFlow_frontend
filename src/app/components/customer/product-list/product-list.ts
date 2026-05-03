import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ProductService, CartService, CategoryService } from '../../../services/api.service';
import { Product, Category } from '../../../models/models';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    MatCardModule, 
    MatButtonModule, 
    MatIconModule, 
    MatGridListModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressBarModule
  ],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private cartService = inject(CartService);

  products: Product[] = [];
  categories: Category[] = [];
  availableSubCategories: Category[] = [];
  searchQuery: string = '';
  selectedCategoryId: number | null = null;
  selectedSubCategoryId: number | null = null;

  ngOnInit() {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts() {
    this.productService.getProducts().subscribe(p => this.products = p);
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe(c => this.categories = c);
  }

  onSearch() {
    if (this.searchQuery.trim()) {
      this.productService.searchProducts(this.searchQuery).subscribe(p => this.products = p);
    } else {
      this.loadProducts();
    }
  }

  onCategoryChange() {
    const category = this.categories.find(c => c.id === this.selectedCategoryId);
    this.availableSubCategories = category?.sousCategories || [];
    this.selectedSubCategoryId = null; // Reset subcategory

    if (this.selectedCategoryId) {
      this.productService.getProductsByCategory(this.selectedCategoryId).subscribe(p => this.products = p);
    } else {
      this.loadProducts();
    }
  }

  onSubCategoryChange() {
    const idToFilter = this.selectedSubCategoryId || this.selectedCategoryId;
    if (idToFilter) {
      this.productService.getProductsByCategory(idToFilter).subscribe(p => this.products = p);
    } else {
      this.loadProducts();
    }
  }

  getSelectedCategoryName(): string {
    return this.categories.find(c => c.id === this.selectedCategoryId)?.nom || '';
  }

  addToCart(product: Product) {
    if (product.id) {
      this.cartService.addToCart(product.id, 1).subscribe({
        next: () => alert('Product added to cart!'),
        error: (err) => console.error(err)
      });
    }
  }
}
