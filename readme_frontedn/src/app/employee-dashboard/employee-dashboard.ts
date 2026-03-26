import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Courier } from '../services/courier';
import { User } from '../services/user';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './employee-dashboard.html',
  styleUrl: './employee-dashboard.css'
})
export class EmployeeDashboard implements OnInit, OnDestroy {

  empName  = sessionStorage.getItem('name')   || 'Employee';
  empEmail = sessionStorage.getItem('email')  || '';
  empId    = Number(sessionStorage.getItem('userId')) || 0;
  activeTab = 'add';


  senderName    = '';
  receiverName  = '';
  flatNo        = '';
  area          = '';
  landmark      = '';
  city          = '';
  state         = '';
  pincode       = '';
  receiverPhone = '';
  addMessage    = '';
  addError      = '';
  isSubmitting  = false;

  myCouriers: any[]  = [];
  courierPage        = 1;
  courierPageSize    = 5;

 
  editMode           = false;
  editCourierId: any = null;


  courierIdForAssign       = '';
  selectedDeliveryPersonId = '';
  deliveryPersons: any[]   = [];
  assignMessage = '';
  assignError   = '';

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
    this.loadDeliveryPersons();
    this.loadMyCouriers();
  }

  ngOnDestroy() {
    window.removeEventListener('popstate', this.popstateHandler);
  }
setTab(tab: string) {
    this.activeTab = tab;
    if (tab === 'mycouriers') this.loadMyCouriers();
    if (tab === 'assign') this.loadMyCouriers();
  }

  loadDeliveryPersons() {
    this.userService.getDeliveryPersons().subscribe((res: any) => {
      this.deliveryPersons = res;
      this.cdr.detectChanges();
    });
  }

  loadMyCouriers() {
    if (!this.empId) return;
    this.courierService.getMyCouriers(this.empId).subscribe({
      next: (res: any) => { this.myCouriers = res; this.courierPage = 1; },
      error: () => {}
    });
  }

  get pagedCouriers(): any[] {
    const start = (this.courierPage - 1) * this.courierPageSize;
    return this.myCouriers.slice(start, start + this.courierPageSize);
  }
  get totalCourierPages(): number {
    return Math.ceil(this.myCouriers.length / this.courierPageSize) || 1;
  }

  addCourier() {
    if (this.isSubmitting) return;
    this.addError = ''; this.addMessage = '';

    if (!this.senderName || !this.receiverName || !this.flatNo || !this.area ||
        !this.city || !this.state || !this.pincode || !this.receiverPhone) {
      this.addError = 'Please fill all required fields';
      return;
    }
    if (this.receiverPhone.length !== 10) {
      this.addError = 'Phone number must be 10 digits';
      return;
    }

    this.isSubmitting = true;
    const data = {
      senderName: this.senderName, receiverName: this.receiverName,
      flatNo: this.flatNo, area: this.area, landmark: this.landmark,
      city: this.city, state: this.state, pincode: this.pincode,
      receiverPhone: this.receiverPhone,
      addedByEmployeeId: this.empId
    };

    this.courierService.addCourier(data).subscribe({
      next: (res: any) => {
        this.addMessage = `✅ Courier added! Tracking ID: ${res.trackingId} `;
        this.clearAddForm();
        this.isSubmitting = false;
        this.loadMyCouriers();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.addError = 'Error adding courier: ' + (err?.error?.message || 'Unknown');
        this.isSubmitting = false;
      }
    });
  }

  clearAddForm() {
    this.senderName = ''; this.receiverName = ''; this.flatNo = '';
    this.area = ''; this.landmark = ''; this.city = '';
    this.state = ''; this.pincode = ''; this.receiverPhone = '';
  }

  startEdit(c: any) {
    this.editMode = true; this.editCourierId = c.id;
    this.senderName = c.senderName || ''; this.receiverName = c.receiverName || '';
    this.flatNo = c.flatNo || ''; this.area = c.area || '';
    this.landmark = c.landmark || ''; this.city = c.city || '';
    this.state = c.state || ''; this.pincode = c.pincode || '';
    this.receiverPhone = c.receiverPhone || '';
    this.activeTab = 'add'; this.addMessage = ''; this.addError = '';
  }

  saveEdit() {
    this.addError = ''; this.addMessage = '';
    const data = {
      senderName: this.senderName, receiverName: this.receiverName,
      flatNo: this.flatNo, area: this.area, landmark: this.landmark,
      city: this.city, state: this.state, pincode: this.pincode,
      receiverPhone: this.receiverPhone
    };
    this.courierService.editCourier(this.editCourierId, data).subscribe({
      next: () => {
        this.addMessage = '✅ Courier updated!';
        this.editMode = false; this.editCourierId = null;
        this.clearAddForm(); this.loadMyCouriers();
      },
      error: () => { this.addError = 'Error updating courier'; }
    });
  }

  cancelEdit() {
    this.editMode = false; this.editCourierId = null;
    this.clearAddForm(); this.addMessage = ''; this.addError = '';
  }

  assignDeliveryPerson() {
  this.assignError = '';
  this.assignMessage = '';

  if (!this.courierIdForAssign || !this.selectedDeliveryPersonId) {
    this.assignError = 'Please enter Courier ID and select a delivery person';
    return;
  }

  this.courierService
    .assignDeliveryPerson(this.courierIdForAssign, this.selectedDeliveryPersonId)
    .subscribe({
      next: () => {
        this.assignMessage = '✅ Delivery person assigned!';
        this.courierIdForAssign = '';
        this.selectedDeliveryPersonId = '';

        this.loadMyCouriers();
        this.cdr.detectChanges();   
      },
      error: (err) => {
        this.assignError =
          'Error: ' + (err?.error?.message || 'Could not assign');
        this.cdr.detectChanges();   
      }
    });
}

  getFullAddress(c: any): string {
    return [c.flatNo, c.area, c.landmark, c.city, c.state, c.pincode].filter(Boolean).join(', ');
  }

  logout() { this.performLogout(); }

  performLogout() {
    const sessionId = sessionStorage.getItem('sessionId');
    if (!sessionId) { this.router.navigate(['/']); return; }
    sessionStorage.clear();
    this.userService.logout(sessionId).subscribe();
    this.router.navigate(['/']);
  }
}
