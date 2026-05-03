import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CategoryService } from '../../../services/api.service';
import { Category } from '../../../models/models';
import { CategoryForm } from './category-form';
import { SubCategoriesList } from './sub-categories-list';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatDialogModule, MatSnackBarModule],
  template: `
    <div class="admin-container">
      <div class="header">
        <h1>Categories Management</h1>
        <button mat-raised-button color="primary" (click)="openAddDialog()">
          <mat-icon>add</mat-icon>
          Add Category
        </button>
      </div>
      <table mat-table [dataSource]="categories" class="mat-elevation-z2">
        <ng-container matColumnDef="id">
          <th mat-header-cell *matHeaderCellDef="let c">ID</th>
          <td mat-cell *matCellDef="let c">{{ c.id }}</td>
        </ng-container>
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef="let c">Name</th>
          <td mat-cell *matCellDef="let c">{{ c.nom }}</td>
        </ng-container>
        <ng-container matColumnDef="desc">
          <th mat-header-cell *matHeaderCellDef="let c">Description</th>
          <td mat-cell *matCellDef="let c">{{ c.description }}</td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef="let c">Actions</th>
          <td mat-cell *matCellDef="let c">
            <button mat-icon-button color="accent" (click)="openSubCategoriesDialog(c)" matTooltip="Manage Sub-categories">
              <mat-icon>list</mat-icon>
            </button>
            <button mat-icon-button color="primary" (click)="openEditDialog(c)"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button color="warn" (click)="deleteCategory(c)"><mat-icon>delete</mat-icon></button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="['id', 'name', 'desc', 'actions']"></tr>
        <tr mat-row *matRowDef="let row; columns: ['id', 'name', 'desc', 'actions'];"></tr>
      </table>
    </div>
  `,
  styles: [`
    .admin-container { max-width: 1000px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    table { width: 100%; background: white; border-radius: 8px; }
  `]
})
export class Categories implements OnInit {
  private categoryService = inject(CategoryService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  categories: Category[] = [];

  ngOnInit() { 
    this.loadCategories(); 
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe(c => this.categories = c);
  }

  openSubCategoriesDialog(category: Category) {
    const dialogRef = this.dialog.open(SubCategoriesList, {
      width: '500px',
      data: { category }
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadCategories();
    });
  }

  openAddDialog() {
    const dialogRef = this.dialog.open(CategoryForm, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.categoryService.createCategory(result).subscribe({
          next: () => {
            this.loadCategories();
            this.snackBar.open('Category created successfully', 'Close', { duration: 3000 });
          },
          error: (err) => {
            console.error('Error creating category', err);
            this.snackBar.open(err.error?.message || 'Error creating category', 'Close', { duration: 5000 });
          }
        });
      }
    });
  }

  openEditDialog(category: Category) {
    const dialogRef = this.dialog.open(CategoryForm, {
      width: '400px',
      data: { category }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && category.id) {
        this.categoryService.updateCategory(category.id, result).subscribe({
          next: () => {
            this.loadCategories();
            this.snackBar.open('Category updated successfully', 'Close', { duration: 3000 });
          },
          error: (err: any) => {
            console.error('Error updating category', err);
            this.snackBar.open(err.error?.message || 'Error updating category', 'Close', { duration: 5000 });
          }
        });
      }
    });
  }

  deleteCategory(category: Category) {
    if (confirm(`Are you sure you want to delete category "${category.nom}"?`)) {
      if (category.id) {
        this.categoryService.deleteCategory(category.id).subscribe({
          next: () => {
            this.loadCategories();
            this.snackBar.open('Category deleted successfully', 'Close', { duration: 3000 });
          },
          error: (err) => {
            console.error('Error deleting category', err);
            this.snackBar.open(err.error?.message || 'Error deleting category', 'Close', { duration: 5000 });
          }
        });
      }
    }
  }
}
