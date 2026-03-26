import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Courier } from '../services/courier';
import { User } from '../services/user';

@Component({
  selector: 'app-delivery-dashboard',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './delivery-dashboard.html',
  styleUrl: './delivery-dashboard.css'
})
export class DeliveryDashboard implements OnInit, OnDestroy {

  delName = sessionStorage.getItem('name')   || 'Delivery Person';
  delId   = Number(sessionStorage.getItem('userId')) || 0;
  activeTab = 'tasks';

  assignedCouriers: any[] = [];
  emptyMessage = '';

  taskPage     = 1;
  taskPageSize = 6;

  selectedCourierId = '';
  selectedStatus    = '';
  statusMsg         = '';
  statusError       = '';

  statusOptions = ['Picked Up', 'In Transit', 'Out for Delivery', 'Delivered'];

  private popstateHandler = () => {
    if (sessionStorage.getItem('role')) this.performLogout();
  };

  constructor(
    private courierService: Courier,
    private userService: User,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', this.popstateHandler);
    this.loadAssignedCouriers();
  }

  ngOnDestroy() {
    window.removeEventListener('popstate', this.popstateHandler);
  }

  setTab(tab: string) { this.activeTab = tab; }

  loadAssignedCouriers() {
    if (!this.delId) return;
    this.courierService.getAssignedCouriers(this.delId).subscribe({
      next: (res: any) => {
        this.assignedCouriers = res;
        this.taskPage = 1;
        this.emptyMessage = res.length === 0 ? 'No couriers assigned to you yet' : '';
        this.cdr.detectChanges();
      },
      error: () => {
        this.emptyMessage = 'Error loading couriers';
        this.cdr.detectChanges();
      }
    });
  }

  get pagedTasks(): any[] {
    const start = (this.taskPage - 1) * this.taskPageSize;
    return this.assignedCouriers.slice(start, start + this.taskPageSize);
  }

  get totalTaskPages(): number {
    return Math.ceil(this.assignedCouriers.length / this.taskPageSize) || 1;
  }

  selectCourier(c: any) {
    this.selectedCourierId = c.id;
    this.selectedStatus = '';
    this.statusMsg = '';
    this.statusError = '';
    this.activeTab = 'update';
    this.cdr.detectChanges();
  }

  updateStatus() {
    this.statusMsg = '';
    this.statusError = '';

    if (!this.selectedCourierId || !this.selectedStatus) {
      this.statusError = 'Please select a courier ID and status';
      this.cdr.detectChanges();
      return;
    }

    this.courierService.updateStatus(this.selectedCourierId, this.selectedStatus).subscribe({
      next: () => {
        this.statusMsg = `✅ Status updated to "${this.selectedStatus}"`;
        this.selectedCourierId = '';
        this.selectedStatus = '';
        this.cdr.detectChanges();     // ✅ show message first
        this.loadAssignedCouriers();  // ✅ then refresh list
      },
      error: () => {
        this.statusError = 'Error updating status';
        this.cdr.detectChanges();
      }
    });
  }

  getFullAddress(c: any): string {
    return [c.flatNo, c.area, c.landmark, c.city, c.state, c.pincode].filter(Boolean).join(', ');
  }

  getStatusClass(status: string): string {
    if (status === 'Delivered')        return 'pill-delivered';
    if (status === 'Out for Delivery') return 'pill-out';
    if (status === 'In Transit')       return 'pill-transit';
    return 'pill-default';
  }

  logout() { this.performLogout(); }

  performLogout() {
    const sessionId = sessionStorage.getItem('sessionId');
    sessionStorage.clear();
    if (sessionId) this.userService.logout(sessionId).subscribe();
    this.router.navigate(['/']);
  }
}
