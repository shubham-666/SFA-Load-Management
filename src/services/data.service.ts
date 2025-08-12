import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { 
  SKU, 
  Vehicle, 
  LoadRequest, 
  LoadRequestLineItem, 
  ApprovalView, 
  WarehouseStock,
  LoadingLog,
  DiscrepancyReason,
  TruckAssignment,
  Notification
} from '../models/interfaces';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private skusSubject = new BehaviorSubject<SKU[]>([]);
  private vehiclesSubject = new BehaviorSubject<Vehicle[]>([]);
  private loadRequestsSubject = new BehaviorSubject<LoadRequest[]>([]);
  private lineItemsSubject = new BehaviorSubject<LoadRequestLineItem[]>([]);
  private warehouseStockSubject = new BehaviorSubject<WarehouseStock[]>([]);
  private loadingLogsSubject = new BehaviorSubject<LoadingLog[]>([]);
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);

  public skus$ = this.skusSubject.asObservable();
  public vehicles$ = this.vehiclesSubject.asObservable();
  public loadRequests$ = this.loadRequestsSubject.asObservable();
  public lineItems$ = this.lineItemsSubject.asObservable();
  public warehouseStock$ = this.warehouseStockSubject.asObservable();
  public loadingLogs$ = this.loadingLogsSubject.asObservable();
  public notifications$ = this.notificationsSubject.asObservable();

  private discrepancyReasons: DiscrepancyReason[] = [
    { reasonId: 1, reasonDescription: 'Stock Shortage' },
    { reasonId: 2, reasonDescription: 'Damaged Stock' },
    { reasonId: 3, reasonDescription: 'Truck Capacity Limitation' },
    { reasonId: 4, reasonDescription: 'Other' }
  ];

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData(): void {
    // Mock SKUs
    const mockSKUs: SKU[] = [
      { skuId: 301, brand: 'Tropicana', productName: 'Orange Juice 1L', packSize: '1L', uom: 'Bottle' },
      { skuId: 305, brand: 'Lay\'s', productName: 'Classic Chips 50g', packSize: '50g', uom: 'Pack' },
      { skuId: 306, brand: 'Tropicana', productName: 'Apple Juice 1L', packSize: '1L', uom: 'Bottle' },
      { skuId: 307, brand: 'Quaker', productName: 'Oats Pouch 500g', packSize: '500g', uom: 'Pouch' },
      { skuId: 308, brand: 'Gatorade', productName: 'Lemon Drink 500ml', packSize: '500ml', uom: 'Bottle' },
      { skuId: 402, brand: 'Pepsi', productName: 'Cola Can 330ml', packSize: '330ml', uom: 'Can' }
    ];

    // Mock Vehicles
    const mockVehicles: Vehicle[] = [
      { truckId: 21, truckNo: 'RJ14AB1234', capacity: 500, status: 'Available', depotId: 1 },
      { truckId: 22, truckNo: 'RJ14AB5678', capacity: 450, status: 'Available', depotId: 1 },
      { truckId: 23, truckNo: 'RJ14CD4321', capacity: 600, status: 'Assigned', depotId: 1 }
    ];

    // Mock Warehouse Stock
    const mockStock: WarehouseStock[] = [
      { skuId: 301, warehouseId: 1, availableQty: 500, reservedQty: 150, updatedOn: '2025-01-15T07:30:00' },
      { skuId: 305, warehouseId: 1, availableQty: 200, reservedQty: 100, updatedOn: '2025-01-15T07:30:00' },
      { skuId: 306, warehouseId: 1, availableQty: 300, reservedQty: 80, updatedOn: '2025-01-15T07:30:00' },
      { skuId: 307, warehouseId: 1, availableQty: 150, reservedQty: 50, updatedOn: '2025-01-15T07:30:00' },
      { skuId: 308, warehouseId: 1, availableQty: 400, reservedQty: 120, updatedOn: '2025-01-15T07:30:00' },
      { skuId: 402, warehouseId: 1, availableQty: 600, reservedQty: 200, updatedOn: '2025-01-15T07:30:00' }
    ];

    this.skusSubject.next(mockSKUs);
    this.vehiclesSubject.next(mockVehicles);
    this.warehouseStockSubject.next(mockStock);
  }

  // SKU Methods
  getSKUs(): Observable<SKU[]> {
    return this.skus$;
  }

  // Vehicle Methods
  getVehicles(): Observable<Vehicle[]> {
    return this.vehicles$;
  }

  getAvailableVehicles(): Observable<Vehicle[]> {
    return new Observable(observer => {
      this.vehicles$.subscribe(vehicles => {
        observer.next(vehicles.filter(v => v.status === 'Available'));
      });
    });
  }

  // Load Request Methods
  createLoadRequest(request: Omit<LoadRequest, 'requestId'>): LoadRequest {
    const requests = this.loadRequestsSubject.value;
    const newRequest: LoadRequest = {
      ...request,
      requestId: Math.max(0, ...requests.map(r => r.requestId)) + 1
    };
    this.loadRequestsSubject.next([...requests, newRequest]);
    return newRequest;
  }

  updateLoadRequest(requestId: number, updates: Partial<LoadRequest>): void {
    const requests = this.loadRequestsSubject.value;
    const index = requests.findIndex(r => r.requestId === requestId);
    if (index !== -1) {
      requests[index] = { ...requests[index], ...updates };
      this.loadRequestsSubject.next([...requests]);
    }
  }

  getLoadRequests(): Observable<LoadRequest[]> {
    return this.loadRequests$;
  }

  // Line Items Methods
  addLineItem(lineItem: Omit<LoadRequestLineItem, 'lineId'>): void {
    const items = this.lineItemsSubject.value;
    const newItem: LoadRequestLineItem = {
      ...lineItem,
      lineId: Math.max(0, ...items.map(i => i.lineId)) + 1
    };
    this.lineItemsSubject.next([...items, newItem]);
  }

  updateLineItem(lineId: number, updates: Partial<LoadRequestLineItem>): void {
    const items = this.lineItemsSubject.value;
    const index = items.findIndex(i => i.lineId === lineId);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates };
      this.lineItemsSubject.next([...items]);
    }
  }

  getLineItemsByRequestId(requestId: number): Observable<LoadRequestLineItem[]> {
    return new Observable(observer => {
      this.lineItems$.subscribe(items => {
        observer.next(items.filter(i => i.requestId === requestId));
      });
    });
  }

  // Warehouse Stock Methods
  getWarehouseStock(): Observable<WarehouseStock[]> {
    return this.warehouseStock$;
  }

  updateStock(skuId: number, shippedQty: number): void {
    const stock = this.warehouseStockSubject.value;
    const index = stock.findIndex(s => s.skuId === skuId);
    if (index !== -1) {
      stock[index].availableQty -= shippedQty;
      stock[index].updatedOn = new Date().toISOString();
      this.warehouseStockSubject.next([...stock]);
    }
  }

  // Discrepancy Reasons
  getDiscrepancyReasons(): DiscrepancyReason[] {
    return this.discrepancyReasons;
  }

  // Loading Logs
  addLoadingLog(log: Omit<LoadingLog, 'logId'>): void {
    const logs = this.loadingLogsSubject.value;
    const newLog: LoadingLog = {
      ...log,
      logId: Math.max(0, ...logs.map(l => l.logId)) + 1
    };
    this.loadingLogsSubject.next([...logs, newLog]);
  }

  getLoadingLogs(): Observable<LoadingLog[]> {
    return this.loadingLogs$;
  }

  // Notifications
  addNotification(notification: Omit<Notification, 'notificationId'>): void {
    const notifications = this.notificationsSubject.value;
    const newNotification: Notification = {
      ...notification,
      notificationId: Math.max(0, ...notifications.map(n => n.notificationId)) + 1
    };
    this.notificationsSubject.next([...notifications, newNotification]);
  }

  getNotificationsByUserId(userId: number): Observable<Notification[]> {
    return new Observable(observer => {
      this.notifications$.subscribe(notifications => {
        observer.next(notifications.filter(n => n.userId === userId));
      });
    });
  }

  markNotificationAsRead(notificationId: number): void {
    const notifications = this.notificationsSubject.value;
    const index = notifications.findIndex(n => n.notificationId === notificationId);
    if (index !== -1) {
      notifications[index].status = 'Read';
      this.notificationsSubject.next([...notifications]);
    }
  }
}