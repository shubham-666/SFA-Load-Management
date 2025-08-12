import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { LSRDashboardComponent } from './components/lsr-dashboard/lsr-dashboard.component';
import { LogisticsDashboardComponent } from './components/logistics-dashboard/logistics-dashboard.component';
import { ForkliftDashboardComponent } from './components/forklift-dashboard/forklift-dashboard.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'lsr-dashboard', component: LSRDashboardComponent },
  { path: 'logistics-dashboard', component: LogisticsDashboardComponent },
  { path: 'forklift-dashboard', component: ForkliftDashboardComponent },
  { path: '**', redirectTo: '/login' }
];