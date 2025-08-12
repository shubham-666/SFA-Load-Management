import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../models/interfaces';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  // Mock users for demo with email verification status
  private mockUsers: User[] = [
    { id: 1, username: 'lsr1', role: 'LSR', name: 'John Doe', depotId: 1, email: 'john.doe@company.com', isEmailVerified: true },
    { id: 2, username: 'logistics1', role: 'LOGISTICS_OFFICER', name: 'Jane Smith', depotId: 1, email: 'jane.smith@company.com', isEmailVerified: true },
    { id: 3, username: 'forklift1', role: 'FORKLIFT_OPERATOR', name: 'Mike Johnson', depotId: 1, email: 'mike.johnson@company.com', isEmailVerified: true }
  ];

  private pendingVerifications: { [email: string]: { code: string, user: User, timestamp: number } } = {};

  constructor() {
    // Check if user is already logged in
    this.loadStoredUser();
  }

  private loadStoredUser(): void {
    const stored = localStorage.getItem('currentUser');
    if (stored) {
      try {
        const user = JSON.parse(stored);
        this.currentUserSubject.next(user);
      } catch (error) {
        localStorage.removeItem('currentUser');
      }
    }
  }

  login(username: string, password: string): Observable<{ success: boolean, message: string, requiresVerification?: boolean, email?: string }> {
    return new Observable(observer => {
      setTimeout(() => {
        const user = this.mockUsers.find(u => u.username === username);
        
        if (!user) {
          observer.next({ success: false, message: 'Invalid username or password' });
          observer.complete();
          return;
        }

        // For demo purposes, any password works, but in real app you'd verify password
        if (password !== 'password') {
          observer.next({ success: false, message: 'Invalid username or password' });
          observer.complete();
          return;
        }

        // Check if email is verified
        if (!user.isEmailVerified) {
          // Send verification email (mock)
          this.sendVerificationEmail(user);
          observer.next({ 
            success: false, 
            message: 'Please verify your email address. A verification code has been sent to your email.',
            requiresVerification: true,
            email: user.email
          });
          observer.complete();
          return;
        }

        // Login successful
        this.currentUserSubject.next(user);
        localStorage.setItem('currentUser', JSON.stringify(user));
        observer.next({ success: true, message: 'Login successful' });
        observer.complete();
      }, 1000); // Simulate network delay
    });
  }

  private sendVerificationEmail(user: User): void {
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    this.pendingVerifications[user.email!] = {
      code: verificationCode,
      user: user,
      timestamp: Date.now()
    };
    
    // In a real app, you would send an actual email here
    console.log(`Verification code for ${user.email}: ${verificationCode}`);
    
    // For demo purposes, show an alert with the code
    setTimeout(() => {
      alert(`Demo: Verification code for ${user.email} is: ${verificationCode}`);
    }, 500);
  }

  verifyEmail(email: string, code: string): Observable<{ success: boolean, message: string }> {
    return new Observable(observer => {
      setTimeout(() => {
        const pending = this.pendingVerifications[email];
        
        if (!pending) {
          observer.next({ success: false, message: 'No pending verification for this email' });
          observer.complete();
          return;
        }

        // Check if code is expired (5 minutes)
        if (Date.now() - pending.timestamp > 5 * 60 * 1000) {
          delete this.pendingVerifications[email];
          observer.next({ success: false, message: 'Verification code has expired. Please request a new one.' });
          observer.complete();
          return;
        }

        if (pending.code !== code) {
          observer.next({ success: false, message: 'Invalid verification code' });
          observer.complete();
          return;
        }

        // Verification successful
        const user = pending.user;
        user.isEmailVerified = true;
        
        // Update the user in mockUsers array
        const userIndex = this.mockUsers.findIndex(u => u.id === user.id);
        if (userIndex !== -1) {
          this.mockUsers[userIndex] = user;
        }

        // Clean up pending verification
        delete this.pendingVerifications[email];

        // Log the user in
        this.currentUserSubject.next(user);
        localStorage.setItem('currentUser', JSON.stringify(user));

        observer.next({ success: true, message: 'Email verified successfully! You are now logged in.' });
        observer.complete();
      }, 1000);
    });
  }

  resendVerificationCode(email: string): Observable<{ success: boolean, message: string }> {
    return new Observable(observer => {
      setTimeout(() => {
        const user = this.mockUsers.find(u => u.email === email);
        
        if (!user) {
          observer.next({ success: false, message: 'User not found' });
          observer.complete();
          return;
        }

        this.sendVerificationEmail(user);
        observer.next({ success: true, message: 'Verification code sent successfully' });
        observer.complete();
      }, 1000);
    });
  }

  logout(): void {
    this.currentUserSubject.next(null);
    localStorage.removeItem('currentUser');
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null;
  }

  // Password reset functionality
  requestPasswordReset(email: string): Observable<{ success: boolean, message: string }> {
    return new Observable(observer => {
      setTimeout(() => {
        const user = this.mockUsers.find(u => u.email === email);
        
        if (!user) {
          observer.next({ success: false, message: 'No account found with this email address' });
          observer.complete();
          return;
        }

        // In a real app, you would send a password reset email
        console.log(`Password reset requested for: ${email}`);
        observer.next({ success: true, message: 'Password reset instructions have been sent to your email' });
        observer.complete();
      }, 1000);
    });
  }
}