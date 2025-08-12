import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <div class="logo">
            <div class="logo-icon">📦</div>
            <h1>SFA Load Management</h1>
          </div>
          <p>Please sign in to continue</p>
        </div>
        
        <!-- Login Form -->
        <form *ngIf="!showVerification && !showForgotPassword" (ngSubmit)="onLogin()" class="login-form">
          <div class="form-group">
            <label for="username">Username</label>
            <input 
              type="text" 
              id="username" 
              [(ngModel)]="username" 
              name="username"
              required
              placeholder="Enter your username"
              [disabled]="isLoading"
            >
          </div>
          
          <div class="form-group">
            <label for="password">Password</label>
            <input 
              type="password" 
              id="password" 
              [(ngModel)]="password" 
              name="password"
              required
              placeholder="Enter your password"
              [disabled]="isLoading"
            >
          </div>
          
          <div class="error-message" *ngIf="errorMessage">
            <i class="error-icon">⚠️</i>
            {{ errorMessage }}
          </div>
          
          <div class="success-message" *ngIf="successMessage">
            <i class="success-icon">✅</i>
            {{ successMessage }}
          </div>
          
          <button type="submit" class="login-btn" [disabled]="!username || !password || isLoading">
            <span *ngIf="isLoading" class="loading-spinner"></span>
            {{ isLoading ? 'Signing In...' : 'Sign In' }}
          </button>

          <div class="forgot-password">
            <button type="button" (click)="showForgotPassword = true" class="link-btn">
              Forgot Password?
            </button>
          </div>
        </form>

        <!-- Email Verification Form -->
        <form *ngIf="showVerification" (ngSubmit)="onVerifyEmail()" class="verification-form">
          <div class="verification-header">
            <h2>Email Verification</h2>
            <p>We've sent a 6-digit code to <strong>{{ verificationEmail }}</strong></p>
          </div>

          <div class="form-group">
            <label for="verificationCode">Verification Code</label>
            <input 
              type="text" 
              id="verificationCode" 
              [(ngModel)]="verificationCode" 
              name="verificationCode"
              required
              placeholder="Enter 6-digit code"
              maxlength="6"
              [disabled]="isLoading"
              class="verification-input"
            >
          </div>

          <div class="error-message" *ngIf="errorMessage">
            <i class="error-icon">⚠️</i>
            {{ errorMessage }}
          </div>

          <div class="success-message" *ngIf="successMessage">
            <i class="success-icon">✅</i>
            {{ successMessage }}
          </div>

          <button type="submit" class="verify-btn" [disabled]="!verificationCode || verificationCode.length !== 6 || isLoading">
            <span *ngIf="isLoading" class="loading-spinner"></span>
            {{ isLoading ? 'Verifying...' : 'Verify Email' }}
          </button>

          <div class="verification-actions">
            <button type="button" (click)="resendCode()" class="link-btn" [disabled]="isLoading">
              Resend Code
            </button>
            <button type="button" (click)="backToLogin()" class="link-btn">
              Back to Login
            </button>
          </div>
        </form>

        <!-- Forgot Password Form -->
        <form *ngIf="showForgotPassword" (ngSubmit)="onForgotPassword()" class="forgot-form">
          <div class="forgot-header">
            <h2>Reset Password</h2>
            <p>Enter your email address and we'll send you instructions to reset your password.</p>
          </div>

          <div class="form-group">
            <label for="resetEmail">Email Address</label>
            <input 
              type="email" 
              id="resetEmail" 
              [(ngModel)]="resetEmail" 
              name="resetEmail"
              required
              placeholder="Enter your email"
              [disabled]="isLoading"
            >
          </div>

          <div class="error-message" *ngIf="errorMessage">
            <i class="error-icon">⚠️</i>
            {{ errorMessage }}
          </div>

          <div class="success-message" *ngIf="successMessage">
            <i class="success-icon">✅</i>
            {{ successMessage }}
          </div>

          <button type="submit" class="reset-btn" [disabled]="!resetEmail || isLoading">
            <span *ngIf="isLoading" class="loading-spinner"></span>
            {{ isLoading ? 'Sending...' : 'Send Reset Instructions' }}
          </button>

          <div class="back-to-login">
            <button type="button" (click)="backToLogin()" class="link-btn">
              Back to Login
            </button>
          </div>
        </form>
        
        <div class="demo-accounts" *ngIf="!showVerification && !showForgotPassword">
          <h3>Demo Accounts:</h3>
          <div class="demo-account" (click)="setCredentials('lsr1', 'password')">
            <div class="demo-role">LSR (Van Sales Rep)</div>
            <div class="demo-creds">lsr1 / password</div>
          </div>
          <div class="demo-account" (click)="setCredentials('logistics1', 'password')">
            <div class="demo-role">Logistics Officer</div>
            <div class="demo-creds">logistics1 / password</div>
          </div>
          <div class="demo-account" (click)="setCredentials('forklift1', 'password')">
            <div class="demo-role">Forklift Operator</div>
            <div class="demo-creds">forklift1 / password</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
    }
    
    .login-card {
      background: white;
      border-radius: 16px;
      padding: 40px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.15);
      width: 100%;
      max-width: 420px;
      animation: slideUp 0.5s ease-out;
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .login-header {
      text-align: center;
      margin-bottom: 30px;
    }

    .logo {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-bottom: 10px;
    }

    .logo-icon {
      font-size: 48px;
      margin-bottom: 10px;
    }
    
    .login-header h1 {
      color: #333;
      margin-bottom: 8px;
      font-size: 24px;
      font-weight: 600;
    }
    
    .login-header p {
      color: #666;
      margin: 0;
      font-size: 14px;
    }

    .verification-header,
    .forgot-header {
      text-align: center;
      margin-bottom: 25px;
    }

    .verification-header h2,
    .forgot-header h2 {
      color: #333;
      margin-bottom: 10px;
      font-size: 20px;
    }

    .verification-header p,
    .forgot-header p {
      color: #666;
      font-size: 14px;
      line-height: 1.5;
    }
    
    .form-group {
      margin-bottom: 20px;
    }
    
    .form-group label {
      display: block;
      margin-bottom: 6px;
      color: #333;
      font-weight: 500;
      font-size: 14px;
    }
    
    .form-group input {
      width: 100%;
      padding: 14px 16px;
      border: 2px solid #e1e5e9;
      border-radius: 10px;
      font-size: 16px;
      transition: all 0.3s ease;
      box-sizing: border-box;
      background: #fafbfc;
    }
    
    .form-group input:focus {
      outline: none;
      border-color: #667eea;
      background: white;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .verification-input {
      text-align: center;
      font-size: 24px !important;
      font-weight: 600;
      letter-spacing: 8px;
    }
    
    .login-btn,
    .verify-btn,
    .reset-btn {
      width: 100%;
      padding: 14px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    
    .login-btn:hover:not(:disabled),
    .verify-btn:hover:not(:disabled),
    .reset-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
    }
    
    .login-btn:disabled,
    .verify-btn:disabled,
    .reset-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .loading-spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top: 2px solid white;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    .error-message {
      color: #e74c3c;
      text-align: center;
      margin-bottom: 20px;
      padding: 12px;
      background: #fdf2f2;
      border-radius: 8px;
      border-left: 4px solid #e74c3c;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
    }

    .success-message {
      color: #27ae60;
      text-align: center;
      margin-bottom: 20px;
      padding: 12px;
      background: #f0f9f0;
      border-radius: 8px;
      border-left: 4px solid #27ae60;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
    }

    .error-icon,
    .success-icon {
      font-size: 16px;
    }

    .forgot-password,
    .back-to-login {
      text-align: center;
      margin-top: 20px;
    }

    .verification-actions {
      display: flex;
      justify-content: space-between;
      margin-top: 20px;
    }

    .link-btn {
      background: none;
      border: none;
      color: #667eea;
      cursor: pointer;
      font-size: 14px;
      text-decoration: underline;
      padding: 5px;
    }

    .link-btn:hover:not(:disabled) {
      color: #5a6fd8;
    }

    .link-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    .demo-accounts {
      margin-top: 30px;
      padding-top: 25px;
      border-top: 1px solid #e1e5e9;
    }
    
    .demo-accounts h3 {
      margin-bottom: 15px;
      color: #333;
      font-size: 14px;
      text-align: center;
    }
    
    .demo-account {
      padding: 12px 16px;
      background: #f8f9fa;
      border-radius: 8px;
      margin-bottom: 10px;
      cursor: pointer;
      transition: all 0.2s ease;
      border: 1px solid #e9ecef;
    }
    
    .demo-account:hover {
      background: #e9ecef;
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .demo-role {
      font-weight: 600;
      color: #333;
      font-size: 13px;
      margin-bottom: 2px;
    }

    .demo-creds {
      font-size: 12px;
      color: #666;
      font-family: 'Courier New', monospace;
    }

    @media (max-width: 480px) {
      .login-container {
        padding: 15px;
      }

      .login-card {
        padding: 30px 25px;
      }

      .verification-actions {
        flex-direction: column;
        gap: 10px;
      }
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  verificationCode = '';
  verificationEmail = '';
  resetEmail = '';
  errorMessage = '';
  successMessage = '';
  isLoading = false;
  showVerification = false;
  showForgotPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin(): void {
    if (this.isLoading) return;
    
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.login(this.username, this.password).subscribe({
      next: (result) => {
        this.isLoading = false;
        
        if (result.success) {
          this.successMessage = result.message;
          setTimeout(() => {
            const user = this.authService.getCurrentUser();
            if (user) {
              this.navigateToUserDashboard(user.role);
            }
          }, 1000);
        } else {
          if (result.requiresVerification) {
            this.showVerification = true;
            this.verificationEmail = result.email || '';
            this.successMessage = result.message;
          } else {
            this.errorMessage = result.message;
          }
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'An error occurred. Please try again.';
        console.error('Login error:', error);
      }
    });
  }

  onVerifyEmail(): void {
    if (this.isLoading) return;
    
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.verifyEmail(this.verificationEmail, this.verificationCode).subscribe({
      next: (result) => {
        this.isLoading = false;
        
        if (result.success) {
          this.successMessage = result.message;
          setTimeout(() => {
            const user = this.authService.getCurrentUser();
            if (user) {
              this.navigateToUserDashboard(user.role);
            }
          }, 1500);
        } else {
          this.errorMessage = result.message;
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'An error occurred. Please try again.';
        console.error('Verification error:', error);
      }
    });
  }

  onForgotPassword(): void {
    if (this.isLoading) return;
    
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.requestPasswordReset(this.resetEmail).subscribe({
      next: (result) => {
        this.isLoading = false;
        
        if (result.success) {
          this.successMessage = result.message;
        } else {
          this.errorMessage = result.message;
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'An error occurred. Please try again.';
        console.error('Password reset error:', error);
      }
    });
  }

  resendCode(): void {
    if (this.isLoading) return;
    
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.resendVerificationCode(this.verificationEmail).subscribe({
      next: (result) => {
        this.isLoading = false;
        
        if (result.success) {
          this.successMessage = result.message;
        } else {
          this.errorMessage = result.message;
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'An error occurred. Please try again.';
        console.error('Resend code error:', error);
      }
    });
  }

  backToLogin(): void {
    this.showVerification = false;
    this.showForgotPassword = false;
    this.verificationCode = '';
    this.resetEmail = '';
    this.errorMessage = '';
    this.successMessage = '';
  }

  private navigateToUserDashboard(role: string): void {
    switch (role) {
      case 'LSR':
        this.router.navigate(['/lsr-dashboard']);
        break;
      case 'LOGISTICS_OFFICER':
        this.router.navigate(['/logistics-dashboard']);
        break;
      case 'FORKLIFT_OPERATOR':
        this.router.navigate(['/forklift-dashboard']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }

  setCredentials(username: string, password: string): void {
    this.username = username;
    this.password = password;
    this.errorMessage = '';
    this.successMessage = '';
  }
}