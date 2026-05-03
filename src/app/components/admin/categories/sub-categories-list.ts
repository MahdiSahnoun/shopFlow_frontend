import { Component, inject, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CategoryService } from '../../../services/api.service';
import { Category } from '../../../models/models';

@Component({
  selector: 'app-sub-categories-list',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    MatDialogModule, 
    MatButtonModule, 
    MatIconModule, 
    MatListModule, 
    MatInputModule, 
    MatFormFieldModule,
    MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>Sub-categories of {{ data.category.nom }}</h2>
    <mat-dialog-content>
      <div class="add-sub-cat flex gap-2 mb-4">
        <mat-form-field appearance="outline" class="flex-grow">
          <mat-label>New Sub-category Name</mat-label>
          <input matInput [(ngModel)]="newName" placeholder="e.g. Laptops" (keyup.enter)="addSubCategory()">
        </mat-form-field>
        <button mat-mini-fab color="primary" [disabled]="!newName" (click)="addSubCategory()">
          <mat-icon>add</mat-icon>
        </button>
      </div>

      <mat-list>
        <div mat-subheader>Existing Sub-categories</div>
        <mat-list-item *ngFor="let sub of data.category.sousCategories">
          <mat-icon matListItemIcon>subdirectory_arrow_right</mat-icon>
          <div matListItemTitle>{{ sub.nom }}</div>
          <button matListItemMeta mat-icon-button color="warn" (click)="deleteSub(sub)">
            <mat-icon>delete</mat-icon>
          </button>
        </mat-list-item>
        <div *ngIf="!data.category.sousCategories?.length" class="empty-msg">
          No sub-categories yet.
        </div>
      </mat-list>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="close()">Close</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .flex { display: flex; }
    .gap-2 { gap: 0.5rem; }
    .mb-4 { margin-bottom: 1rem; }
    .flex-grow { flex-grow: 1; }
    .empty-msg { padding: 16px; color: #666; font-style: italic; }
    .add-sub-cat { margin-top: 8px; align-items: center; }
  `]
})
export class SubCategoriesList implements OnInit {
  private categoryService = inject(CategoryService);
  private snackBar = inject(MatSnackBar);
  private dialogRef = inject(MatDialogRef<SubCategoriesList>);

  newName = '';

  constructor(@Inject(MAT_DIALOG_DATA) public data: { category: Category }) {}

  ngOnInit() {}

  addSubCategory() {
    if (!this.newName) return;

    const newSub: Category = {
      nom: this.newName,
      parentId: this.data.category.id
    };

    this.categoryService.createCategory(newSub).subscribe({
      next: (created) => {
        if (!this.data.category.sousCategories) {
          this.data.category.sousCategories = [];
        }
        this.data.category.sousCategories.push(created);
        this.newName = '';
        this.snackBar.open('Sub-category added', 'Close', { duration: 2000 });
      },
      error: (err) => this.snackBar.open('Error adding sub-category', 'Close', { duration: 3000 })
    });
  }

  deleteSub(sub: Category) {
    if (confirm(`Delete sub-category "${sub.nom}"?`)) {
      if (sub.id) {
        this.categoryService.deleteCategory(sub.id).subscribe({
          next: () => {
            this.data.category.sousCategories = this.data.category.sousCategories?.filter((s: Category) => s.id !== sub.id);
            this.snackBar.open('Sub-category deleted', 'Close', { duration: 2000 });
          },
          error: (err) => this.snackBar.open(err.error?.message || 'Error deleting sub-category', 'Close', { duration: 3000 })
        });
      }
    }
  }

  close() {
    this.dialogRef.close(true);
  }
}
