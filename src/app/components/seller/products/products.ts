import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { ProductService } from '../../../services/api.service';
import { Product } from '../../../models/models';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { ProductForm } from './product-form';

@Component({
  selector: 'app-seller-products',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatDialogModule, MatCardModule],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class SellerProducts implements OnInit {
  private productService = inject(ProductService);
  private dialog = inject(MatDialog);

  products: Product[] = [];

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.productService.getProducts().subscribe(p => this.products = p);
  }

  openAddDialog() {
    const dialogRef = this.dialog.open(ProductForm, { width: '600px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.productService.createProduct(result).subscribe(() => this.loadProducts());
      }
    });
  }

  openEditDialog(product: Product) {
    const dialogRef = this.dialog.open(ProductForm, { 
      width: '600px',
      data: product
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.productService.updateProduct(product.id!, result).subscribe(() => this.loadProducts());
      }
    });
  }

  deleteProduct(id: number) {
    const dialogRef = this.dialog.open(ConfirmDialog);
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.productService.deleteProduct(id).subscribe(() => this.loadProducts());
      }
    });
  }
}
