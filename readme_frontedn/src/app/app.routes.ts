import { Routes } from '@angular/router';
import { Login } from './login/login';
import { AdminDashboard } from './admin-dashboard/admin-dashboard';
import { EmployeeDashboard } from './employee-dashboard/employee-dashboard';
import { DeliveryDashboard } from './delivery-dashboard/delivery-dashboard';
import { Track } from './track/track';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: Login },
  { path: 'admin', component: AdminDashboard, canActivate: [authGuard], data: { role: 'ADMIN' } },
  { path: 'employee', component: EmployeeDashboard, canActivate: [authGuard], data: { role: 'EMPLOYEE' } },
  { path: 'delivery', component: DeliveryDashboard, canActivate: [authGuard], data: { role: 'DELIVERY_PERSON' } },
  { path: 'track', component: Track },
  { path: '**', redirectTo: '' }
];
