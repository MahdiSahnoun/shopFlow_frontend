import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { CategoryService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Category, Product } from '../../../models/models';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatCheckboxModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Edit Product' : 'Add New Product' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="productForm" class="flex flex-col gap-4 mt-2">
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Product Name</mat-label>
          <input matInput formControlName="nom" placeholder="e.g. Wireless Mouse">
          <mat-error *ngIf="productForm.get('nom')?.hasError('required')">Name is required</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="3" placeholder="Describe your product"></textarea>
        </mat-form-field>

        <div class="flex gap-4">
          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Price ($)</mat-label>
            <input matInput type="number" formControlName="prix">
            <mat-error *ngIf="productForm.get('prix')?.hasError('required')">Price is required</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Promo Price ($)</mat-label>
            <input matInput type="number" formControlName="prixPromo">
          </mat-form-field>
        </div>

        <div class="flex gap-4">
          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Stock</mat-label>
            <input matInput type="number" formControlName="stock">
            <mat-error *ngIf="productForm.get('stock')?.hasError('required')">Stock is required</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Main Category</mat-label>
            <mat-select (selectionChange)="onMainCategoryChange($event.value)">
              <mat-option *ngFor="let cat of categories" [value]="cat">
                {{ cat.nom }}
              </mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="flex gap-4" *ngIf="availableSubCategories.length > 0">
          <div class="flex-1"></div>
          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Sub-category</mat-label>
            <mat-select formControlName="categories" multiple>
              <mat-option *ngFor="let sub of availableSubCategories" [value]="sub.id">
                {{ sub.nom }}
              </mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="image-upload-container">
          <label>Product Image</label>
          <div class="flex items-center gap-4 mt-2">
            <button type="button" mat-stroked-button (click)="fileInput.click()">
              <mat-icon>cloud_upload</mat-icon>
              Choose Image
            </button>
            <input #fileInput type="file" (change)="onFileSelected($event)" accept="image/*" style="display: none">
            <span *ngIf="selectedFileName" class="text-sm text-gray-600">{{ selectedFileName }}</span>
          </div>
          <div *ngIf="imagePreview" class="mt-4">
            <img [src]="imagePreview" alt="Preview" class="h-32 w-32 object-cover rounded border">
          </div>
        </div>

        <mat-checkbox formControlName="actif">Product is active and visible</mat-checkbox>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" [disabled]="productForm.invalid" (click)="onSave()">
        {{ data ? 'Save Changes' : 'Add Product' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .flex-1 { flex: 1; }
    .gap-4 { gap: 1rem; }
    .mt-2 { margin-top: 0.5rem; }
    .mt-4 { margin-top: 1rem; }
    .w-full { width: 100%; }
    .items-center { align-items: center; }
    .text-sm { font-size: 0.875rem; }
    .text-gray-600 { color: #4b5563; }
    .image-upload-container { 
      padding: 1rem;
      border: 1px dashed #ccc;
      border-radius: 8px;
    }
  `]
})
export class ProductForm implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<ProductForm>);
  private categoryService = inject(CategoryService);
  private authService = inject(AuthService);
  public data = inject(MAT_DIALOG_DATA);

  categories: Category[] = [];
  availableSubCategories: Category[] = [];
  imagePreview: string | null = null;
  selectedFileName: string | null = null;

  productForm = this.fb.group({
    nom: ['', Validators.required],
    description: [''],
    prix: [null as number | null, [Validators.required, Validators.min(0)]],
    prixPromo: [null as number | null, [Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    categories: [[] as number[]],
    images: [''],
    actif: [true],
    sellerId: [null as number | null]
  });

  ngOnInit() {
    this.categoryService.getCategories().subscribe(cats => this.categories = cats);
    
    const user = this.authService.currentUser();
    if (user) {
      this.productForm.patchValue({ sellerId: user.id });
    }

    if (this.data) {
      this.productForm.patchValue(this.data);
      if (this.data.images) {
        this.imagePreview = this.data.images;
      }
    }
  }

  onMainCategoryChange(category: Category) {
    this.availableSubCategories = category.sousCategories || [];
    this.productForm.patchValue({ categories: [] }); // Reset selected subcategories
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFileName = file.name;
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
        this.productForm.patchValue({ images: this.imagePreview });
      };
      reader.readAsDataURL(file);
    }
  }

  onCancel() {
    this.dialogRef.close();
  }

  onSave() {
    if (this.productForm.valid) {
      this.dialogRef.close(this.productForm.value);
    }
  }
}
