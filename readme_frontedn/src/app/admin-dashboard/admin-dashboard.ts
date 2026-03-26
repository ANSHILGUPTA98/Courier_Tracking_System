import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { User } from '../services/user';
import { Courier } from '../services/courier';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit, OnDestroy {

  adminEmail = sessionStorage.getItem('email') || '';
  adminName  = sessionStorage.getItem('name')  || 'Admin';
  activeTab  = 'users';

  name = ''; email = ''; password = ''; role = '';
  addMessage = ''; addError = '';

  private editingUser: any = null;
  editUserId: any = null;
  editName = ''; editEmail = ''; editPassword = ''; editRole = ''; editError = '';

  users: any[] = [];
  deleteMessage = ''; deleteError = '';
  userPage = 1; userPageSize = 10;

  sessions: any[] = [];
  sessionPage = 1; sessionPageSize = 10;

  allCouriers: any[] = [];
  courierPage = 1; courierPageSize = 10;

  private loaded = { users: false, sessions: false, couriers: false };
  private popstateHandler = () => { if (sessionStorage.getItem('role')) this.performLogout(); };

  constructor(private userService: User, private courierService: Courier,
              private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', this.popstateHandler);
    this.loadUsers();
  }

  ngOnDestroy() { window.removeEventListener('popstate', this.popstateHandler); }

  setTab(tab: string) {
    this.activeTab = tab;
    if (tab === 'users'    && !this.loaded.users)    this.loadUsers();
    if (tab === 'sessions' && !this.loaded.sessions) this.loadSessions();
    if (tab === 'couriers' && !this.loaded.couriers) this.loadAllCouriers();
  }

  addUser() {
    this.addMessage = ''; this.addError = '';
    this.name = this.name.trim(); this.email = this.email.trim();
    this.password = this.password.trim(); this.role = this.role.trim();

    if (!this.name || !this.email || !this.password || !this.role)
      return void (this.addError = 'Please fill all fields');

    if (!/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(this.email))
      return void (this.addError = 'Please enter a valid email address');

    if (this.users.some(u => u.email.toLowerCase() === this.email.toLowerCase()))
      return void (this.addError = '⚠️ A user with this email already exists.');

    this.userService.addUser(
      { name: this.name, email: this.email, password: this.password, role: this.role },
      this.adminEmail
    ).subscribe({
      next: (res: any) => {
        this.addMessage = `✅ "${res.name}" added successfully!`;
        this.name = this.email = this.password = this.role = '';
        this.loadUsers();
      },
      error: (err) => { this.addError = err?.error?.message || err?.error || 'Error adding user'; }
    });
  }

  loadUsers() {
    this.userService.getAllUsers().subscribe({
      next: (res: any) => {
        this.users = res
          .filter((u: any) => u.role === 'EMPLOYEE' || u.role === 'DELIVERY_PERSON')
          .map((u: any) => ({ ...u, oldRole: u.role }));
        this.userPage = 1; this.loaded.users = true; this.cdr.detectChanges();
      },
      error: () => { this.users = []; this.cdr.detectChanges(); }
    });
  }

  get pagedUsers()      { const s = (this.userPage - 1) * this.userPageSize; return this.users.slice(s, s + this.userPageSize); }
  get totalUserPages()  { return Math.ceil(this.users.length / this.userPageSize) || 1; }

  startEditUser(u: any) {
    this.editingUser = u; this.editUserId = u.id;
    this.editName = u.name; this.editEmail = u.email;
    this.editPassword = ''; this.editRole = u.role; this.editError = '';
    this.deleteMessage = ''; this.deleteError = '';
  }

  cancelEditUser() {
    this.editUserId = null; this.editingUser = null;
    this.editName = ''; this.editEmail = ''; this.editPassword = ''; this.editRole = ''; this.editError = '';
  }

  saveEditUser() {
    this.editError = '';
    if (!this.editName || !this.editEmail || !this.editRole)
      return void (this.editError = 'Name, email and role are required');

    if (!/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(this.editEmail))
      return void (this.editError = 'Please enter a valid email address');

    if (this.users.some(u => u.email.toLowerCase() === this.editEmail.toLowerCase() && u.id !== this.editingUser.id))
      return void (this.editError = '⚠️ This email is already used by another user');

    this.userService.updateUser(this.editingUser.id,
      { name: this.editName, email: this.editEmail,
        password: this.editPassword || this.editingUser.password, role: this.editRole },
      this.adminEmail
    ).subscribe({
      next: () => {
        Object.assign(this.editingUser, { name: this.editName, email: this.editEmail, role: this.editRole });
        this.cancelEditUser();
        this.deleteMessage = '✅ User updated successfully!';
        this.cdr.detectChanges();
      },
      error: (err: any) => { this.editError = err?.error || 'Error updating user'; this.cdr.detectChanges(); }
    });
  }

  deleteUser(userId: any, userName: string) {
    if (!confirm(`Delete user "${userName}"?`)) return;
    this.deleteMessage = ''; this.deleteError = '';
    const oldUsers = [...this.users];

    this.users = this.users.filter(u => u.id !== userId);
    this.userPage = Math.min(this.userPage, this.totalUserPages);
    this.cdr.detectChanges();

    this.userService.deleteUserById(userId, this.adminEmail).subscribe({
      next: () => { this.deleteMessage = `✅ "${userName}" deleted`; this.cdr.detectChanges(); },
      error: () => { this.users = oldUsers; this.deleteError = 'Error deleting user'; this.cdr.detectChanges(); }
    });
  }

  loadSessions() {
    this.userService.getSessions().subscribe({
      next: (res: any) => { this.sessions = res; this.sessionPage = 1; this.loaded.sessions = true; this.cdr.detectChanges(); },
      error: () => { this.sessions = []; this.cdr.detectChanges(); }
    });
  }

  get pagedSessions()      { const s = (this.sessionPage - 1) * this.sessionPageSize; return this.sessions.slice(s, s + this.sessionPageSize); }
  get totalSessionPages()  { return Math.ceil(this.sessions.length / this.sessionPageSize) || 1; }

  loadAllCouriers() {
    this.courierService.getAllCouriers().subscribe({
      next: (res: any) => { this.allCouriers = res; this.courierPage = 1; this.loaded.couriers = true; this.cdr.detectChanges(); },
      error: () => { this.allCouriers = []; this.cdr.detectChanges(); }
    });
  }

  get pagedCouriers()      { const s = (this.courierPage - 1) * this.courierPageSize; return this.allCouriers.slice(s, s + this.courierPageSize); }
  get totalCourierPages()  { return Math.ceil(this.allCouriers.length / this.courierPageSize) || 1; }

  getFullAddress(c: any): string {
    return [c.flatNo, c.area, c.landmark, c.city, c.state, c.pincode].filter(Boolean).join(', ');
  }

  logout() { this.performLogout(); }

  performLogout() {
    const sessionId = sessionStorage.getItem('sessionId');
    sessionStorage.clear();
    if (sessionId) this.userService.logout(sessionId).subscribe();
    this.router.navigate(['/']);
  }
}