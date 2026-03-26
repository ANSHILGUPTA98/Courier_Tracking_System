import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { finalize, take, timeout } from 'rxjs/operators';
import { Courier } from '../services/courier';

@Component({
  selector: 'app-track',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './track.html',
  styleUrl: './track.css'
})
export class Track {
  trackingId = '';
  result: any = null;
  error = '';
  loading = false;

  statusSteps = ['Booked', 'Assigned', 'Picked Up', 'In Transit', 'Out for Delivery', 'Delivered'];

  constructor(
    private courierService: Courier,
    private router: Router,
    private cdr: ChangeDetectorRef  
  ) {}

  trackCourier() {
    const id = this.trackingId.trim();

    if (!id || this.loading) {
      if (!id) this.error = 'Please enter a Tracking ID';
      return;
    }

    this.loading = true;
    this.result = null;
    this.error = '';

    this.courierService.trackCourier(id).pipe(
      take(1),
      timeout(8000),
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();   
      })
    ).subscribe({
      next: (res: any) => {
        this.result = res;
        this.cdr.detectChanges();  
      },
      error: () => {
        this.error = 'Tracking is taking too long or tracking ID is invalid';
        this.cdr.detectChanges();   
      }
    });
  }

  getStepIndex(status: string): number {
    return this.statusSteps.indexOf(status);
  }

  getFullAddress(): string {
    if (!this.result) return '';
    return [
      this.result.flatNo,
      this.result.area,
      this.result.landmark,
      this.result.city,
      this.result.state,
      this.result.pincode
    ].filter(Boolean).join(', ');
  }

  goBack() {
    this.router.navigate(['/']);
  }
}