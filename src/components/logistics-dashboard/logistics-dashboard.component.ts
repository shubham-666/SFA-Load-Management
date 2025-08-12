import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { DataService } from '../../services/data.service';
import { User, LoadRequest, LoadRequestLineItem, Vehicle } from '../../models/interfaces';

@Component({
  selector: 'app-logistics-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <div class="header-content">
          <h1>Logistics Officer Dashboard</h1>
          <div class="user-info">
            <span>Welcome, {{ currentUser?.name }}</span>
            <button (click)="logout()" class="logout-btn">Logout</button>
          </div>
        </div>
      </header>

      <div class="dashboard-content">
        <div class="tabs">
          <button 
            class="tab-btn" 
            [class.active]="activeTab === 'pending-requests'"
            (click)="activeTab = 'pending-requests'"
          >
            Pending Requests ({{ pendingRequests.length }})
          </button>
          <button 
            class="tab-btn" 
            [class.active]="activeTab === 'approved-requests'"
            (click)="activeTab = 'approved-requests'"
          >
            Approved Requests
          </button>
        </div>

        <!-- Pending Requests Tab -->
        <div *ngIf="activeTab === 'pending-requests'" class="tab-content">
          <div class="requests-section">
            <h2>Pending Load Requests</h2>
            
            <div *ngFor="let request of pendingRequests" class="request-card">
              <div class="request-header">
                <div class="request-info">
                  <h3>Request #{{ request.requestId }}</h3>
                  <p>LSR: {{ getLSRName(request.lsrId) }} | Journey: {{ request.journeyDate | date }}</p>
                  <p>Truck: {{ getTruckNumber(request.selectedTruckId) }} | Buffer: {{ request.bufferAdjustment }}%</p>
                </div>
                <div class="request-actions">
                  <button (click)="bulkApprove(request.requestId)" class="btn btn-success btn-sm">
                    Bulk Approve
                  </button>
                  <button (click)="rejectRequest(request.requestId)" class="btn btn-danger btn-sm">
                    Reject
                  </button>
                </div>
              </div>

              <div class="line-items">
                <table class="items-table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Product</th>
                      <th>Order Type</th>
                      <th>Requested Qty</th>
                      <th>Available Stock</th>
                      <th>Approved Qty</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let item of getLineItemsByRequestId(request.requestId)">
                      <td>{{ item.skuId }}</td>
                      <td>{{ item.brand }} - {{ item.productName }}</td>
                      <td>
                        <span class="order-type-badge" [class]="'type-' + item.orderType.toLowerCase()">
                          {{ item.orderType }}
                        </span>
                      </td>
                      <td>{{ item.requestedQty }}</td>
                      <td>{{ getAvailableStock(item.skuId) }}</td>
                      <td>
                        <input 
                          type="number" 
                          [(ngModel)]="item.approvedQty" 
                          class="qty-input"
                          [max]="item.requestedQty"
                          min="0"
                        >
                      </td>
                      <td>
                        <button (click)="approveLineItem(item)" class="btn btn-primary btn-sm">
                          Approve
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="truck-assignment">
                <h4>Truck Assignment</h4>
                <div class="assignment-form">
                  <div class="form-group">
                    <label>Truck</label>
                    <select [(ngModel)]="request.selectedTruckId" class="form-control">
                      <option *ngFor="let vehicle of availableVehicles" [value]="vehicle.truckId">
                        {{ vehicle.truckNo }} ({{ vehicle.capacity }}kg) - {{ getUtilization(request.requestId, vehicle.truckId) }}% utilized
                      </option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Driver ID</label>
                    <input type="number" [(ngModel)]="driverAssignments[request.requestId]" class="form-control" placeholder="Enter Driver ID">
                  </div>
                  <div class="form-group">
                    <label>Helper ID</label>
                    <input type="number" [(ngModel)]="helperAssignments[request.requestId]" class="form-control" placeholder="Enter Helper ID">
                  </div>
                </div>
              </div>

              <div class="final-actions">
                <button (click)="finalizeRequest(request)" class="btn btn-success">
                  Finalize Load Sheet
                </button>
              </div>
            </div>

            <div *ngIf="pendingRequests.length === 0" class="no-requests">
              <p>No pending requests at the moment.</p>
            </div>
          </div>
        </div>

        <!-- Approved Requests Tab -->
        <div *ngIf="activeTab === 'approved-requests'" class="tab-content">
          <div class="requests-section">
            <h2>Approved Load Requests</h2>
            
            <div *ngFor="let request of approvedRequests" class="request-card approved">
              <div class="request-header">
                <div class="request-info">
                  <h3>Request #{{ request.requestId }}</h3>
                  <p>LSR: {{ getLSRName(request.lsrId) }} | Journey: {{ request.journeyDate | date }}</p>
                  <p>Truck: {{ getTruckNumber(request.selectedTruckId) }}</p>
                  <span class="status-badge status-approved">Approved</span>
                </div>
              </div>

              <div class="line-items">
                <table class="items-table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Product</th>
                      <th>Requested Qty</th>
                      <th>Approved Qty</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let item of getLineItemsByRequestId(request.requestId)">
                      <td>{{ item.skuId }}</td>
                      <td>{{ item.brand }} - {{ item.productName }}</td>
                      <td>{{ item.requestedQty }}</td>
                      <td>{{ item.approvedQty }}</td>
                      <td>
                        <span class="approval-status" 
                              [class.partial]="item.approvedQty < item.requestedQty"
                              [class.full]="item.approvedQty === item.requestedQty">
                          {{ item.approvedQty === item.requestedQty ? 'Full Approval' : 'Partial Approval' }}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div *ngIf="approvedRequests.length === 0" class="no-requests">
              <p>No approved requests yet.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: #f5f7fa;
    }
    
    .dashboard-header {
      background: white;
      border-bottom: 1px solid #e1e5e9;
      padding: 0 20px;
    }
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px 0;
    }
    
    .header-content h1 {
      margin: 0;
      color: #333;
    }
    
    .user-info {
      display: flex;
      align-items: center;
      gap: 15px;
    }
    
    .logout-btn {
      padding: 8px 16px;
      background: #e74c3c;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
    }
    
    .dashboard-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }
    
    .tabs {
      display: flex;
      margin-bottom: 20px;
      border-bottom: 1px solid #e1e5e9;
    }
    
    .tab-btn {
      padding: 12px 24px;
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      cursor: pointer;
      font-weight: 500;
      color: #666;
      transition: all 0.3s;
    }
    
    .tab-btn.active {
      color: #667eea;
      border-bottom-color: #667eea;
    }
    
    .tab-content {
      background: white;
      border-radius: 8px;
      padding: 30px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .request-card {
      border: 1px solid #e1e5e9;
      border-radius: 8px;
      margin-bottom: 20px;
      padding: 20px;
      background: white;
    }
    
    .request-card.approved {
      border-left: 4px solid #28a745;
    }
    
    .request-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;
    }
    
    .request-info h3 {
      margin: 0 0 10px 0;
      color: #333;
    }
    
    .request-info p {
      margin: 5px 0;
      color: #666;
      font-size: 14px;
    }
    
    .request-actions {
      display: flex;
      gap: 10px;
    }
    
    .items-table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    
    .items-table th,
    .items-table td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #e1e5e9;
    }
    
    .items-table th {
      background: #f8f9fa;
      font-weight: 600;
      color: #333;
    }
    
    .qty-input {
      width: 80px;
      padding: 6px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    
    .order-type-badge {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }
    
    .type-recommended { background: #e3f2fd; color: #1976d2; }
    .type-preorder { background: #f3e5f5; color: #7b1fa2; }
    .type-posm { background: #e8f5e8; color: #388e3c; }
    .type-psr { background: #fff3e0; color: #f57c00; }
    
    .truck-assignment {
      margin: 20px 0;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 6px;
    }
    
    .truck-assignment h4 {
      margin: 0 0 15px 0;
      color: #333;
    }
    
    .assignment-form {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      gap: 15px;
    }
    
    .form-group {
      display: flex;
      flex-direction: column;
    }
    
    .form-group label {
      margin-bottom: 5px;
      font-weight: 500;
      color: #333;
    }
    
    .form-control {
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    
    .final-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 20px;
    }
    
    .btn {
      padding: 8px 16px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.3s;
    }
    
    .btn-sm {
      padding: 6px 12px;
      font-size: 12px;
    }
    
    .btn-primary {
      background: #667eea;
      color: white;
    }
    
    .btn-success {
      background: #28a745;
      color: white;
    }
    
    .btn-danger {
      background: #e74c3c;
      color: white;
    }
    
    .btn:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }
    
    .status-badge {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }
    
    .status-approved {
      background: #d4edda;
      color: #155724;
    }
    
    .approval-status {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }
    
    .approval-status.full {
      background: #d4edda;
      color: #155724;
    }
    
    .approval-status.partial {
      background: #fff3cd;
      color: #856404;
    }
    
    .no-requests {
      text-align: center;
      padding: 40px;
      color: #666;
    }
  `]
})
export class LogisticsDashboardComponent implements OnInit {
  currentUser: User | null = null;
  activeTab = 'pending-requests';
  
  // Data
  pendingRequests: LoadRequest[] = [];
  approvedRequests: LoadRequest[] = [];
  allLineItems: LoadRequestLineItem[] = [];
  availableVehicles: Vehicle[] = [];
  
  // Assignments
  driverAssignments: { [requestId: number]: number } = {};
  helperAssignments: { [requestId: number]: number } = {};

  constructor(
    private authService: AuthService,
    private dataService: DataService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser || this.currentUser.role !== 'LOGISTICS_OFFICER') {
      this.router.navigate(['/login']);
      return;
    }

    this.loadData();
  }

  private loadData(): void {
    this.dataService.getLoadRequests().subscribe(requests => {
      this.pendingRequests = requests.filter(r => r.status === 'Submitted');
      this.approvedRequests = requests.filter(r => r.status === 'Approved');
    });

    this.dataService.lineItems$.subscribe(items => {
      this.allLineItems = items;
    });

    this.dataService.getAvailableVehicles().subscribe(vehicles => {
      this.availableVehicles = vehicles;
    });
  }

  getLineItemsByRequestId(requestId: number): LoadRequestLineItem[] {
    return this.allLineItems.filter(item => item.requestId === requestId);
  }

  getLSRName(lsrId: number): string {
    // Mock LSR names
    const lsrNames: { [id: number]: string } = {
      1: 'John Doe',
      2: 'Jane Smith',
      3: 'Mike Johnson'
    };
    return lsrNames[lsrId] || `LSR ${lsrId}`;
  }

  getTruckNumber(truckId: number): string {
    const truck = this.availableVehicles.find(v => v.truckId === truckId);
    return truck ? truck.truckNo : 'Unknown';
  }

  getAvailableStock(skuId: number): number {
    // Mock stock data
    const stockData: { [skuId: number]: number } = {
      301: 500,
      305: 200,
      306: 300,
      307: 150,
      308: 400,
      402: 600
    };
    return stockData[skuId] || 0;
  }

  getUtilization(requestId: number, truckId: number): number {
    const truck = this.availableVehicles.find(v => v.truckId === truckId);
    if (!truck) return 0;

    const items = this.getLineItemsByRequestId(requestId);
    const totalWeight = items.reduce((sum, item) => sum + (item.approvedQty || item.requestedQty), 0);
    
    return Math.round((totalWeight / truck.capacity) * 100);
  }

  bulkApprove(requestId: number): void {
    const items = this.getLineItemsByRequestId(requestId);
    items.forEach(item => {
      item.approvedQty = item.requestedQty;
      this.dataService.updateLineItem(item.lineId, { approvedQty: item.requestedQty });
    });
    
    alert('All items bulk approved!');
  }

  approveLineItem(item: LoadRequestLineItem): void {
    if (item.approvedQty > item.requestedQty) {
      alert('Approved quantity cannot exceed requested quantity');
      return;
    }

    this.dataService.updateLineItem(item.lineId, { approvedQty: item.approvedQty });
    
    // Send notification if approved qty is less than requested
    if (item.approvedQty < item.requestedQty) {
      this.dataService.addNotification({
        userId: this.getRequestLSRId(item.requestId),
        message: `Approved Qty (${item.approvedQty}) less than Requested (${item.requestedQty}) for SKU ${item.skuId}`,
        status: 'Unread',
        createdOn: new Date().toISOString()
      });
    }
    
    alert('Item approved successfully!');
  }

  private getRequestLSRId(requestId: number): number {
    const request = [...this.pendingRequests, ...this.approvedRequests].find(r => r.requestId === requestId);
    return request ? request.lsrId : 1;
  }

  rejectRequest(requestId: number): void {
    if (confirm('Are you sure you want to reject this request?')) {
      this.dataService.updateLoadRequest(requestId, { status: 'Rejected' });
      alert('Request rejected successfully!');
    }
  }

  finalizeRequest(request: LoadRequest): void {
    const items = this.getLineItemsByRequestId(request.requestId);
    const hasUnapprovedItems = items.some(item => item.approvedQty === 0);
    
    if (hasUnapprovedItems) {
      alert('Please approve all items before finalizing the request.');
      return;
    }

    // Update request status
    this.dataService.updateLoadRequest(request.requestId, { status: 'Approved' });
    
    // Create truck assignment (mock)
    const driverId = this.driverAssignments[request.requestId] || 301;
    const helperId = this.helperAssignments[request.requestId] || 401;
    
    alert(`Load sheet finalized successfully!\nTruck: ${this.getTruckNumber(request.selectedTruckId)}\nDriver ID: ${driverId}\nHelper ID: ${helperId}`);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}