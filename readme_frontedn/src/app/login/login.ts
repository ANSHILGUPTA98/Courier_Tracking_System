import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { User } from '../services/user';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login implements OnInit {

  email = '';
  password = '';
  errorMsg = '';
  loading = false;

  constructor(
    private userService: User,
    private router: Router,
    private cdr: ChangeDetectorRef  
  ) {}

  ngOnInit() {
    const sessionId = sessionStorage.getItem('sessionId');
    const role = sessionStorage.getItem('role');

    if (!sessionId || !role) {
      sessionStorage.clear();
      return;
    }

    this.userService.checkSession(sessionId).subscribe({
      next: (res: any) => {
        if (res?.active && res?.role) {
          sessionStorage.setItem('role', res.role);
          this.redirectByRole(res.role);
        } else {
          sessionStorage.clear();
        }
        this.cdr.detectChanges();   
      },
      error: () => {
        sessionStorage.clear();
        this.cdr.detectChanges();   
      }
    });
  }

  login() {
    if (!this.email || !this.password) {
      this.errorMsg = 'Please enter email and password';
      this.cdr.detectChanges();   
      return;
    }

    this.loading = true;
    this.errorMsg = '';
    this.cdr.detectChanges();    

    const data = { email: this.email, password: this.password };

    this.userService.login(data).subscribe({
      next: (res: any) => {
        sessionStorage.setItem('sessionId', String(res.sessionId));
        sessionStorage.setItem('email', res.user.email);
        sessionStorage.setItem('role', res.user.role);
        sessionStorage.setItem('userId', String(res.user.id));
        sessionStorage.setItem('name', res.user.name);

        this.loading = false;
        this.cdr.detectChanges();   

        this.redirectByRole(res.user.role);
      },
      error: () => {
        this.errorMsg = 'Invalid email or password';
        this.loading = false;
        this.cdr.detectChanges();  
      }
    });
  }

  redirectByRole(role: string) {
    if (role === 'ADMIN') this.router.navigate(['/admin']);
    else if (role === 'EMPLOYEE') this.router.navigate(['/employee']);
    else if (role === 'DELIVERY_PERSON') this.router.navigate(['/delivery']);
  }

  goToTrack() {
    this.router.navigate(['/track']);
  }
}
