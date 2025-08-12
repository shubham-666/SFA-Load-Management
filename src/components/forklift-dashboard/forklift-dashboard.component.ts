import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { DataService } from '../../services/data.service';
import { User, LoadRequest, LoadRequestLineItem, DiscrepancyReason } from '../../models/interfaces';

@Component({
  selector: 'app-forklift-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <div class="header-content">
          <h1>Forklift Operator Dashboard</h1>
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
            [class.active]="activeTab === 'approved-loads'"
            (click)="activeTab = 'approved-loads'"
          >
            Approved Loads ({{ approvedRequests.length }})
          </button>
          <button 
            class="tab-btn" 
            [class.active]="activeTab === 'loading-history'"
            (click)="activeTab = 'loading-history'"
          >
            Loading History
          </button>
        </div>

        <!-- Approved Loads Tab -->
        <div *ngIf="activeTab === 'approved-loads'" class="tab-content">
          <div class="loads-section">
            <h2>Approved Loads Ready for Loading</h2>
            
            <div *ngFor="let request of approvedRequests" class="load-card">
              <div class="load-header">
                <div class="load-info">
                  <h3>Load Sheet #{{ request.requestId }}</h3>
                  <p>LSR: {{ getLSRName(request.lsrId) }} | Journey: {{ request.journeyDate | date }}</p>
                  <p>Truck: {{ getTruckNumber(request.selectedTruckId) }}</p>
                </div>
                <div class="load-status">
                  <span class="status-badge" [class]="getLoadingStatusClass(request.requestId)">
                    {{ getLoadingStatus(request.requestId) }}
                  </span>
                </div>
              </div>

              <div class="loading-controls" *ngIf="!isLoadingStarted(request.requestId)">
                <button (click)="startLoading(request.requestId)" class="btn btn-primary">
                  Start Loading
                </button>
              </div>

              <div class="loading-form" *ngIf="isLoadingStarted(request.requestId)">
                <div class="loading-times">
                  <div class="time-info">
                    <strong>Loading Started:</strong> {{ getLoadingStartTime(request.requestId) | date:'short' }}
                  </div>
                </div>

                <div class="items-loading">
                  <table class="loading-table">
                    <thead>
                      <tr>
                        <th>SKU</th>
                        <th>Product</th>
                        <th>Approved Qty</th>
                        <th>Shipped Qty</th>
                        <th>Discrepancy Reason</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let item of getLineItemsByRequestId(request.requestId)">
                        <td>{{ item.skuId }}</td>
                        <td>{{ item.brand }} - {{ item.productName }}</td>
                        <td>{{ item.approvedQty }}</td>
                        <td>
                          <input 
                            type="number" 
                            [(ngModel)]="item.shippedQty" 
                            class="qty-input"
                            [max]="item.approvedQty"
                            min="0"
                            (ngModelChange)="onShippedQtyChange(item)"
                          >
                        </td>
                        <td>
                          <select 
                            [(ngModel)]="discrepancyReasons[item.lineId]" 
                            class="form-control"
                            [disabled]="item.shippedQty >= item.approvedQty"
                          >
                            <option value="">No Discrepancy</option>
                            <option *ngFor="let reason of discrepancyReasonsList" [value]="reason.reasonId">
                              {{ reason.reasonDescription }}
                            </option>
                          </select>
                        </td>
                        <td>
                          <span class="loading-status" 
                                [class.complete]="item.shippedQty > 0"
                                [class.pending]="item.shippedQty === 0">
                            {{ item.shippedQty > 0 ? 'Loaded' : 'Pending' }}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div class="loading-actions">
                  <div class="remarks-section">
                    <label>Loading Remarks</label>
                    <textarea 
                      [(ngModel)]="loadingRemarks[request.requestId]" 
                      class="form-control"
                      rows="3"
                      placeholder="Enter any remarks about the loading process..."
                    ></textarea>
                  </div>
                  
                  <div class="action-buttons">
                    <button (click)="completeLoading(request.requestId)" class="btn btn-success">
                      Complete Loading
                    </button>
                    <button (click)="cancelLoading(request.requestId)" class="btn btn-secondary">
                      Cancel Loading
                    </button>
                  </div>
                </div>
              </div>

              <div class="completed-info" *ngIf="isLoadingCompleted(request.requestId)">
                <div class="completion-details">
                  <p><strong>Loading Completed:</strong> {{ getLoadingEndTime(request.requestId) | date:'short' }}</p>
                  <p><strong>Departure Time:</strong> {{ getDepartureTime(request.requestId) | date:'short' }}</p>
                  <p><strong>Total Items Loaded:</strong> {{ getTotalLoadedItems(request.requestId) }}</p>
                </div>
              </div>
            </div>

            <div *ngIf="approvedRequests.length === 0" class="no-loads">
              <p>No approved loads available for loading.</p>
            </div>
          </div>
        </div>

        <!-- Loading History Tab -->
        <div *ngIf="activeTab === 'loading-history'" class="tab-content">
          <div class="history-section">
            <h2>Loading History</h2>
            
            <div class="history-filters">
              <input type="date" [(ngModel)]="historyDateFilter" class="form-control" placeholder="Filter by date">
              <button (click)="clearFilters()" class="btn btn-secondary">Clear Filters</button>
            </div>

            <div class="history-list">
              <div *ngFor="let log of getFilteredLoadingHistory()" class="history-card">
                <div class="history-header">
                  <h4>Load Sheet #{{ log.assignmentId }}</h4>
                  <span class="history-date">{{ log.loadingStart | date:'short' }}</span>
                </div>
                <div class="history-details">
                  <p><strong>SKU:</strong> {{ log.skuId }}</p>
                  <p><strong>Loaded Quantity:</strong> {{ log.loadedQty }}</p>
                  <p><strong>Duration:</strong> {{ getLoadingDuration(log.loadingStart, log.loadingEnd) }}</p>
                  <p *ngIf="log.discrepancyReason"><strong>Discrepancy:</strong> {{ log.discrepancyReason }}</p>
                  <p *ngIf="log.remarks"><strong>Remarks:</strong> {{ log.remarks }}</p>
                </div>
              </div>
            </div>

            <div *ngIf="getFilteredLoadingHistory().length === 0" class="no-history">
              <p>No loading history found.</p>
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
    
    .load-card {
      border: 1px solid #e1e5e9;
      border-radius: 8px;
      margin-bottom: 20px;
      padding: 20px;
      background: white;
    }
    
    .load-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;
    }
    
    .load-info h3 {
      margin: 0 0 10px 0;
      color: #333;
    }
    
    .load-info p {
      margin: 5px 0;
      color: #666;
      font-size: 14px;
    }
    
    .status-badge {
      padding: 6px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }
    
    .status-ready { background: #fff3cd; color: #856404; }
    .status-loading { background: #cce5ff; color: #0066cc; }
    .status-completed { background: #d4edda; color: #155724; }
    
    .loading-controls {
      margin: 20px 0;
    }
    
    .loading-form {
      margin: 20px 0;
    }
    
    .loading-times {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 6px;
      margin-bottom: 20px;
    }
    
    .time-info {
      color: #333;
      font-size: 14px;
    }
    
    .loading-table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    
    .loading-table th,
    .loading-table td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #e1e5e9;
    }
    
    .loading-table th {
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
    
    .loading-status {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }
    
    .loading-status.complete {
      background: #d4edda;
      color: #155724;
    }
    
    .loading-status.pending {
      background: #f8d7da;
      color: #721c24;
    }
    
    .loading-actions {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #e1e5e9;
    }
    
    .remarks-section {
      margin-bottom: 20px;
    }
    
    .remarks-section label {
      display: block;
      margin-bottom: 5px;
      font-weight: 500;
      color: #333;
    }
    
    .action-buttons {
      display: flex;
      gap: 15px;
      justify-content: flex-end;
    }
    
    .completed-info {
      background: #d4edda;
      padding: 15px;
      border-radius: 6px;
      margin-top: 20px;
    }
    
    .completion-details p {
      margin: 5px 0;
      color: #155724;
    }
    
    .form-control {
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      width: 100%;
    }
    
    .btn {
      padding: 10px 20px;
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
    
    .btn-success {
      background: #28a745;
      color: white;
    }
    
    .btn-secondary {
      background: #6c757d;
      color: white;
    }
    
    .btn:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }
    
    .history-filters {
      display: flex;
      gap: 15px;
      margin-bottom: 20px;
      align-items: center;
    }
    
    .history-filters .form-control {
      width: 200px;
    }
    
    .history-card {
      border: 1px solid #e1e5e9;
      border-radius: 6px;
      padding: 15px;
      margin-bottom: 15px;
    }
    
    .history-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
    
    .history-header h4 {
      margin: 0;
      color: #333;
    }
    
    .history-date {
      color: #666;
      font-size: 14px;
    }
    
    .history-details p {
      margin: 5px 0;
      color: #666;
      font-size: 14px;
    }
    
    .no-loads,
    .no-history {
      text-align: center;
      padding: 40px;
      color: #666;
    }
  `]
})
export class ForkliftDashboardComponent implements OnInit {
  currentUser: User | null = null;
  activeTab = 'approved-loads';
  
  // Data
  approvedRequests: LoadRequest[] = [];
  allLineItems: LoadRequestLineItem[] = [];
  discrepancyReasonsList: DiscrepancyReason[] = [];
  
  // Loading state
  loadingStates: { [requestId: number]: 'ready' | 'loading' | 'completed' } = {};
  loadingStartTimes: { [requestId: number]: string } = {};
  loadingEndTimes: { [requestId: number]: string } = {};
  departureTimes: { [requestId: number]: string } = {};
  discrepancyReasons: { [lineId: number]: number } = {};
  loadingRemarks: { [requestId: number]: string } = {};
  
  // History filter
  historyDateFilter = '';

  constructor(
    private authService: AuthService,
    private dataService: DataService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser || this.currentUser.role !== 'FORKLIFT_OPERATOR') {
      this.router.navigate(['/login']);
      return;
    }

    this.loadData();
    this.initializeLoadingStates();
  }

  private loadData(): void {
    this.dataService.getLoadRequests().subscribe(requests => {
      this.approvedRequests = requests.filter(r => r.status === 'Approved');
    });

    this.dataService.lineItems$.subscribe(items => {
      this.allLineItems = items;
    });

    this.discrepancyReasonsList = this.dataService.getDiscrepancyReasons();
  }

  private initializeLoadingStates(): void {
    this.approvedRequests.forEach(request => {
      if (!this.loadingStates[request.requestId]) {
        this.loadingStates[request.requestId] = 'ready';
      }
    });
  }

  getLineItemsByRequestId(requestId: number): LoadRequestLineItem[] {
    return this.allLineItems.filter(item => item.requestId === requestId);
  }

  getLSRName(lsrId: number): string {
    const lsrNames: { [id: number]: string } = {
      1: 'John Doe',
      2: 'Jane Smith',
      3: 'Mike Johnson'
    };
    return lsrNames[lsrId] || `LSR ${lsrId}`;
  }

  getTruckNumber(truckId: number): string {
    // Mock truck data
    const trucks: { [id: number]: string } = {
      21: 'RJ14AB1234',
      22: 'RJ14AB5678',
      23: 'RJ14CD4321'
    };
    return trucks[truckId] || 'Unknown';
  }

  getLoadingStatus(requestId: number): string {
    const status = this.loadingStates[requestId] || 'ready';
    switch (status) {
      case 'ready': return 'Ready for Loading';
      case 'loading': return 'Loading in Progress';
      case 'completed': return 'Loading Completed';
      default: return 'Unknown';
    }
  }

  getLoadingStatusClass(requestId: number): string {
    const status = this.loadingStates[requestId] || 'ready';
    return `status-${status}`;
  }

  isLoadingStarted(requestId: number): boolean {
    return this.loadingStates[requestId] === 'loading';
  }

  isLoadingCompleted(requestId: number): boolean {
    return this.loadingStates[requestId] === 'completed';
  }

  getLoadingStartTime(requestId: number): string {
    return this.loadingStartTimes[requestId] || '';
  }

  getLoadingEndTime(requestId: number): string {
    return this.loadingEndTimes[requestId] || '';
  }

  getDepartureTime(requestId: number): string {
    return this.departureTimes[requestId] || '';
  }

  getTotalLoadedItems(requestId: number): number {
    const items = this.getLineItemsByRequestId(requestId);
    return items.reduce((sum, item) => sum + (item.shippedQty || 0), 0);
  }

  startLoading(requestId: number): void {
    this.loadingStates[requestId] = 'loading';
    this.loadingStartTimes[requestId] = new Date().toISOString();
    
    // Initialize shipped quantities to approved quantities by default
    const items = this.getLineItemsByRequestId(requestId);
    items.forEach(item => {
      if (item.shippedQty === 0) {
        item.shippedQty = item.approvedQty;
      }
    });
  }

  onShippedQtyChange(item: LoadRequestLineItem): void {
    // Update the line item
    this.dataService.updateLineItem(item.lineId, { shippedQty: item.shippedQty });
    
    // Clear discrepancy reason if shipped qty equals approved qty
    if (item.shippedQty >= item.approvedQty) {
      delete this.discrepancyReasons[item.lineId];
    }
  }

  completeLoading(requestId: number): void {
    const items = this.getLineItemsByRequestId(requestId);
    
    // Validate that all items have discrepancy reasons if needed
    const itemsWithDiscrepancy = items.filter(item => item.shippedQty < item.approvedQty);
    const missingReasons = itemsWithDiscrepancy.filter(item => !this.discrepancyReasons[item.lineId]);
    
    if (missingReasons.length > 0) {
      alert('Please provide discrepancy reasons for all items with shipped quantity less than approved quantity.');
      return;
    }

    // Complete the loading
    this.loadingStates[requestId] = 'completed';
    this.loadingEndTimes[requestId] = new Date().toISOString();
    this.departureTimes[requestId] = new Date().toISOString();

    // Create loading logs
    items.forEach(item => {
      const discrepancyReason = this.discrepancyReasons[item.lineId];
      const reasonText = discrepancyReason ? 
        this.discrepancyReasonsList.find(r => r.reasonId === discrepancyReason)?.reasonDescription : 
        undefined;

      this.dataService.addLoadingLog({
        assignmentId: requestId,
        skuId: item.skuId,
        loadedQty: item.shippedQty,
        loadingStart: this.loadingStartTimes[requestId],
        loadingEnd: this.loadingEndTimes[requestId],
        departureTime: this.departureTimes[requestId],
        remarks: this.loadingRemarks[requestId] || '',
        discrepancyReason: reasonText
      });

      // Update warehouse stock
      this.dataService.updateStock(item.skuId, item.shippedQty);
    });

    alert('Loading completed successfully! Warehouse stock has been updated.');
  }

  cancelLoading(requestId: number): void {
    if (confirm('Are you sure you want to cancel the loading process?')) {
      this.loadingStates[requestId] = 'ready';
      delete this.loadingStartTimes[requestId];
      delete this.loadingRemarks[requestId];
      
      // Reset shipped quantities
      const items = this.getLineItemsByRequestId(requestId);
      items.forEach(item => {
        item.shippedQty = 0;
        this.dataService.updateLineItem(item.lineId, { shippedQty: 0 });
        delete this.discrepancyReasons[item.lineId];
      });
    }
  }

  getFilteredLoadingHistory(): any[] {
    // Mock loading history - in real app, this would come from the service
    const mockHistory = [
      {
        assignmentId: 2001,
        skuId: 301,
        loadedQty: 45,
        loadingStart: '2025-01-15T08:10:00',
        loadingEnd: '2025-01-15T08:25:00',
        departureTime: '2025-01-15T08:40:00',
        remarks: 'All good',
        discrepancyReason: undefined
      },
      {
        assignmentId: 2002,
        skuId: 305,
        loadedQty: 88,
        loadingStart: '2025-01-14T09:15:00',
        loadingEnd: '2025-01-14T09:30:00',
        departureTime: '2025-01-14T09:45:00',
        remarks: 'Minor delay due to packaging',
        discrepancyReason: 'Stock Shortage'
      }
    ];

    if (this.historyDateFilter) {
      return mockHistory.filter(log => 
        log.loadingStart.startsWith(this.historyDateFilter)
      );
    }

    return mockHistory;
  }

  getLoadingDuration(startTime: string, endTime: string): string {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationMs = end.getTime() - start.getTime();
    const minutes = Math.floor(durationMs / 60000);
    return `${minutes} minutes`;
  }

  clearFilters(): void {
    this.historyDateFilter = '';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}