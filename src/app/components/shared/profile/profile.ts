import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../services/auth.service';
import { AddressService } from '../../../services/api.service';
import { UserService } from '../../../services/user.service';
import { User, Address } from '../../../models/models';

import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { AddressDialog } from './address-dialog';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  private authService = inject(AuthService);
  private addressService = inject(AddressService);
  private userService = inject(UserService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  user: User | null = null;
  addresses: Address[] = [];
  loading = true;
  isEditing = false;
  profileForm!: FormGroup;

  ngOnInit() {
    this.user = this.authService.currentUser();
    if (this.user) {
      this.initForm();
      this.loadAddresses();
    } else {
      this.loading = false;
    }
  }

  openAddressDialog(address?: Address) {
    const dialogRef = this.dialog.open(AddressDialog, {
      width: '520px',
      data: { address: address ? { ...address } : null, userId: this.user?.id }
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result && result.success) {
        this.loadAddresses();
        this.snackBar.open(result.message || 'Address saved', 'Close', { duration: 3000 });
      }
    });
  }

  onEdit(address: Address) {
    console.log('Editing address:', address);
    this.snackBar.open('Opening address editor', 'Close', { duration: 1500 });
    this.openAddressDialog(address);
  }

  onDelete(address: Address) {
    console.log('Requested delete for address:', address);
    this.snackBar.open('Confirm delete', 'Close', { duration: 1200 });
    if (address.id) this.deleteAddress(address.id);
  }

  initForm() {
    this.profileForm = this.fb.group({
      prenom: [this.user?.prenom || '', Validators.required],
      nom: [this.user?.nom || '', Validators.required],
      email: [this.user?.email || '', [Validators.required, Validators.email]]
    });
  }

  loadAddresses() {
    if (!this.user?.id) return;
    
    this.addressService.getAddresses(this.user.id).subscribe({
      next: (data) => {
        this.addresses = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading addresses', err);
        this.loading = false;
      }
    });
  }

  deleteAddress(id: number) {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: 'Delete Address',
        message: 'Are you sure you want to delete this address?',
        confirmText: 'Delete',
        color: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loading = true;
        this.addressService.deleteAddress(id).subscribe({
          next: () => {
            this.loadAddresses();
            this.snackBar.open('Address deleted successfully', 'Close', { duration: 3000 });
          },
          error: (err) => {
            this.loading = false;
            console.error('Error deleting address', err);
            this.snackBar.open('Failed to delete address', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  setAsPrimary(address: Address) {
    if (address.id) {
      this.loading = true;
      const updatedAddress = { ...address, principal: true };
      this.addressService.updateAddress(address.id, updatedAddress).subscribe({
        next: () => {
          this.loadAddresses();
          this.snackBar.open('Primary address updated', 'Close', { duration: 3000 });
        },
        error: (err) => {
          this.loading = false;
          console.error('Error updating primary address', err);
          this.snackBar.open('Failed to update primary address', 'Close', { duration: 3000 });
        }
      });
    }
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      this.initForm(); // Reset form if cancelled
    }
  }

  saveProfile() {
    if (this.profileForm.valid && this.user?.id) {
      this.loading = true;
      this.userService.updateProfile(this.user.id, this.profileForm.value).subscribe({
        next: (updatedUser) => {
          this.user = updatedUser;
          this.isEditing = false;
          this.loading = false;
          this.snackBar.open('Profile updated successfully!', 'Close', { duration: 3000 });
        },
        error: (err) => {
          this.loading = false;
          console.error('Error updating profile', err);
          this.snackBar.open('Failed to update profile. Please try again.', 'Close', { duration: 3000 });
        }
      });
    }
  }

  getRoleLabel(role: string): string {
    switch (role) {
      case 'ADMIN': return 'Administrator';
      case 'SELLER': return 'Seller';
      case 'CUSTOMER': return 'Customer';
      default: return role;
    }
  }
}
