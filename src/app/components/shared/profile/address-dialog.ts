import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AddressService } from '../../../services/api.service';
import { Address } from '../../../models/models';

@Component({
  selector: 'app-address-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCheckboxModule, MatSnackBarModule, MatDialogModule],
  templateUrl: './address-dialog.html'
})
export class AddressDialog {
  form!: FormGroup;

  loading = false;

  constructor(
    private dialogRef: MatDialogRef<AddressDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { address?: Address | null; userId?: number },
    private fb: FormBuilder,
    private addressService: AddressService,
    private snackBar: MatSnackBar
  ) {
    // Initialize the form now that FormBuilder is available
    this.form = this.fb.group({
      rue: [data?.address?.rue ?? '', Validators.required],
      ville: [data?.address?.ville ?? '', Validators.required],
      codePostal: [data?.address?.codePostal ?? '', Validators.required],
      pays: [data?.address?.pays ?? '', Validators.required],
      principal: [!!data?.address?.principal]
    });
  }

  cancel() {
    this.dialogRef.close({ success: false });
  }

  save() {
    if (this.form.invalid) return;
    const payload: Address = {
      rue: String(this.form.value.rue || ''),
      ville: String(this.form.value.ville || ''),
      codePostal: String(this.form.value.codePostal || ''),
      pays: String(this.form.value.pays || ''),
      principal: !!this.form.value.principal
    };

    this.loading = true;
    if (this.data?.address?.id) {
      this.addressService.updateAddress(this.data.address.id!, payload).subscribe({
        next: (res) => {
          this.loading = false;
          this.dialogRef.close({ success: true, message: 'Address updated', address: res });
        },
        error: (err) => {
          this.loading = false;
          console.error('Error updating address', err);
          this.snackBar.open('Failed to update address', 'Close', { duration: 3000 });
        }
      });
    } else {
      const customerId = this.data?.userId;
      if (!customerId) {
        this.loading = false;
        this.snackBar.open('User not found', 'Close', { duration: 3000 });
        return;
      }
      this.addressService.createAddress(customerId, payload).subscribe({
        next: (res) => {
          this.loading = false;
          this.dialogRef.close({ success: true, message: 'Address created', address: res });
        },
        error: (err) => {
          this.loading = false;
          console.error('Error creating address', err);
          this.snackBar.open('Failed to create address', 'Close', { duration: 3000 });
        }
      });
    }
  }
}
