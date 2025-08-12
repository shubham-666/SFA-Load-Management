import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { DataService } from '../../services/data.service';
import { User, SKU, Vehicle, LoadRequest, LoadRequestLineItem, WarehouseStock } from '../../models/interfaces';

@Component({
  selector: 'app-lsr-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <div class="header-content">
          <h1>LSR Dashboard</h1>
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
            [class.active]="activeTab === 'load-request'"
            (click)="activeTab = 'load-request'"
          >
            Load Request
          </button>
          <button 
            class="tab-btn" 
            [class.active]="activeTab === 'my-requests'"
            (click)="activeTab = 'my-requests'"
          >
            My Requests
          </button>
        </div>

        <!-- Load Request Tab -->
        <div *ngIf="activeTab === 'load-request'" class="tab-content">
          <div class="load-request-section">
            <h2>Create New Load Request</h2>
            
            <div class="form-row">
              <div class="form-group">
                <label>Journey Date</label>
                <input type="date" [(ngModel)]="journeyDate" class="form-control">
              </div>
              <div class="form-group">
                <label>Select Truck</label>
                <select [(ngModel)]="selectedTruckId" class="form-control">
                  <option *ngFor="let vehicle of availableVehicles" [value]="vehicle.truckId">
                    {{ vehicle.truckNo }} ({{ vehicle.capacity }}kg)
                  </option>
                </select>
              </div>
            </div>

            <div class="recommended-load">
              <h3>Recommended Van Load</h3>
              <div class="load-items">
                <div class="item-header">
                  <div class="add-item-section">
                    <select [(ngModel)]="selectedSKU" class="form-control">
                      <option value="">Select SKU to add</option>
                      <option *ngFor="let sku of skus" [value]="sku.skuId">
                        {{ sku.brand }} - {{ sku.productName }}
                      </option>
                    </select>
                    <input 
                      type="number" 
                      [(ngModel)]="newItemQty" 
                      placeholder="Quantity"
                      class="form-control"
                      min="1"
                    >
                    <select [(ngModel)]="newItemOrderType" class="form-control">
                      <option value="Recommended">Recommended</option>
                      <option value="PreOrder">Pre-Order</option>
                      <option value="POSM">POSM</option>
                      <option value="PSR">PSR</option>
                    </select>
                    <button (click)="addLineItem()" class="btn btn-primary">Add Item</button>
                  </div>
                </div>
                
                <table class="items-table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Brand</th>
                      <th>Product</th>
                      <th>Order Type</th>
                      <th>Requested Qty</th>
                      <th>Available Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let item of currentLineItems">
                      <td>{{ item.skuId }}</td>
                      <td>{{ item.brand }}</td>
                      <td>{{ item.productName }}</td>
                      <td>
                        <span class="order-type-badge" [class]="'type-' + item.orderType.toLowerCase()">
                          {{ item.orderType }}
                        </span>
                      </td>
                      <td>
                        <input 
                          type="number" 
                          [(ngModel)]="item.requestedQty" 
                          class="qty-input"
                          min="1"
                        >
                      </td>
                      <td>{{ getAvailableStock(item.skuId) }}</td>
                      <td>
                        <button (click)="removeLineItem(item.lineId)" class="btn btn-danger btn-sm">
                          Remove
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="buffer-adjustment">
              <label>Buffer Adjustment (%)</label>
              <input 
                type="number" 
                [(ngModel)]="bufferAdjustment" 
                class="form-control"
                placeholder="Enter +/- percentage"
              >
            </div>

            <div class="form-actions">
              <button (click)="saveDraft()" class="btn btn-secondary">Save as Draft</button>
              <button (click)="submitRequest()" class="btn btn-primary" [disabled]="currentLineItems.length === 0">
                Submit Request
              </button>
            </div>
          </div>
        </div>

        <!-- My Requests Tab -->
        <div *ngIf="activeTab === 'my-requests'" class="tab-content">
          <div class="requests-section">
            <h2>My Load Requests</h2>
            <div class="requests-list">
              <div *ngFor="let request of myRequests" class="request-card">
                <div class="request-header">
                  <h3>Request #{{ request.requestId }}</h3>
                  <span class="status-badge" [class]="'status-' + request.status.toLowerCase()">
                    {{ request.status }}
                  </span>
                </div>
                <div class="request-details">
                  <p><strong>Journey Date:</strong> {{ request.journeyDate | date }}</p>
                  <p><strong>Truck:</strong> {{ getTruckNumber(request.selectedTruckId) }}</p>
                  <p><strong>Buffer Adjustment:</strong> {{ request.bufferAdjustment }}%</p>
                  <p><strong>Submitted:</strong> {{ request.submittedTimestamp | date:'short' }}</p>
                </div>
              </div>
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
      max-width: 1200px;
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
      max-width: 1200px;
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
    
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 20px;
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
      padding: 10px;
      border: 2px solid #e1e5e9;
      border-radius: 6px;
      font-size: 14px;
    }
    
    .form-control:focus {
      outline: none;
      border-color: #667eea;
    }
    
    .recommended-load {
      margin: 30px 0;
    }
    
    .recommended-load h3 {
      margin-bottom: 20px;
      color: #333;
    }
    
    .add-item-section {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: 10px;
      margin-bottom: 20px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 6px;
    }
    
    .items-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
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
    
    .buffer-adjustment {
      margin: 20px 0;
    }
    
    .buffer-adjustment label {
      display: block;
      margin-bottom: 5px;
      font-weight: 500;
    }
    
    .form-actions {
      display: flex;
      gap: 15px;
      justify-content: flex-end;
      margin-top: 30px;
    }
    
    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.3s;
    }
    
    .btn-primary {
      background: #667eea;
      color: white;
    }
    
    .btn-primary:hover:not(:disabled) {
      background: #5a6fd8;
    }
    
    .btn-secondary {
      background: #6c757d;
      color: white;
    }
    
    .btn-danger {
      background: #e74c3c;
      color: white;
    }
    
    .btn-sm {
      padding: 6px 12px;
      font-size: 12px;
    }
    
    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    
    .requests-list {
      display: grid;
      gap: 20px;
    }
    
    .request-card {
      background: white;
      border: 1px solid #e1e5e9;
      border-radius: 8px;
      padding: 20px;
    }
    
    .request-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }
    
    .request-header h3 {
      margin: 0;
      color: #333;
    }
    
    .status-badge {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }
    
    .status-draft { background: #f8f9fa; color: #6c757d; }
    .status-submitted { background: #fff3cd; color: #856404; }
    .status-approved { background: #d4edda; color: #155724; }
    .status-rejected { background: #f8d7da; color: #721c24; }
    
    .request-details p {
      margin: 5px 0;
      color: #666;
    }
  `]
})
export class LSRDashboardComponent implements OnInit {
  currentUser: User | null = null;
  activeTab = 'load-request';
  
  // Form data
  journeyDate = new Date().toISOString().split('T')[0];
  selectedTruckId = 0;
  bufferAdjustment = 0;
  selectedSKU = '';
  newItemQty = 1;
  newItemOrderType = 'Recommended';
  
  // Data
  skus: SKU[] = [];
  availableVehicles: Vehicle[] = [];
  warehouseStock: WarehouseStock[] = [];
  currentLineItems: LoadRequestLineItem[] = [];
  myRequests: LoadRequest[] = [];
  currentRequestId = 0;

  constructor(
    private authService: AuthService,
    private dataService: DataService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser || this.currentUser.role !== 'LSR') {
      this.router.navigate(['/login']);
      return;
    }

    this.loadData();
  }

  private loadData(): void {
    this.dataService.getSKUs().subscribe(skus => {
      this.skus = skus;
    });

    this.dataService.getAvailableVehicles().subscribe(vehicles => {
      this.availableVehicles = vehicles;
      if (vehicles.length > 0 && !this.selectedTruckId) {
        this.selectedTruckId = vehicles[0].truckId;
      }
    });

    this.dataService.getWarehouseStock().subscribe(stock => {
      this.warehouseStock = stock;
    });

    this.dataService.getLoadRequests().subscribe(requests => {
      this.myRequests = requests.filter(r => r.lsrId === this.currentUser!.id);
    });
  }

  addLineItem(): void {
    if (!this.selectedSKU || this.newItemQty <= 0) return;

    const sku = this.skus.find(s => s.skuId === parseInt(this.selectedSKU));
    if (!sku) return;

    // Check if item already exists
    const existingItem = this.currentLineItems.find(item => 
      item.skuId === sku.skuId && item.orderType === this.newItemOrderType
    );

    if (existingItem) {
      existingItem.requestedQty += this.newItemQty;
    } else {
      const newItem: LoadRequestLineItem = {
        lineId: Date.now(), // Temporary ID
        requestId: this.currentRequestId,
        skuId: sku.skuId,
        brand: sku.brand,
        productName: sku.productName,
        orderType: this.newItemOrderType as any,
        requestedQty: this.newItemQty,
        approvedQty: 0,
        shippedQty: 0
      };
      this.currentLineItems.push(newItem);
    }

    // Reset form
    this.selectedSKU = '';
    this.newItemQty = 1;
  }

  removeLineItem(lineId: number): void {
    this.currentLineItems = this.currentLineItems.filter(item => item.lineId !== lineId);
  }

  getAvailableStock(skuId: number): number {
    const stock = this.warehouseStock.find(s => s.skuId === skuId);
    return stock ? stock.availableQty : 0;
  }

  getTruckNumber(truckId: number): string {
    const truck = this.availableVehicles.find(v => v.truckId === truckId);
    return truck ? truck.truckNo : 'Unknown';
  }

  saveDraft(): void {
    this.saveRequest('Draft');
  }

  submitRequest(): void {
    this.saveRequest('Submitted');
  }

  private saveRequest(status: 'Draft' | 'Submitted'): void {
    if (!this.currentUser) return;

    const request: Omit<LoadRequest, 'requestId'> = {
      lsrId: this.currentUser.id,
      defaultTruckId: this.selectedTruckId,
      selectedTruckId: this.selectedTruckId,
      journeyDate: this.journeyDate,
      bufferAdjustment: this.bufferAdjustment,
      status: status,
      submittedTimestamp: status === 'Submitted' ? new Date().toISOString() : undefined
    };

    const savedRequest = this.dataService.createLoadRequest(request);
    this.currentRequestId = savedRequest.requestId;

    // Save line items
    this.currentLineItems.forEach(item => {
      item.requestId = savedRequest.requestId;
      this.dataService.addLineItem(item);
    });

    // Reset form
    this.currentLineItems = [];
    this.bufferAdjustment = 0;
    
    alert(`Request ${status.toLowerCase()} successfully!`);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}