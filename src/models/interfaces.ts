export interface User {
  id: number;
  username: string;
  role: 'LSR' | 'LOGISTICS_OFFICER' | 'FORKLIFT_OPERATOR';
  name: string;
  depotId?: number;
  email?: string;
  isEmailVerified?: boolean;
}

export interface SKU {
  skuId: number;
  brand: string;
  productName: string;
  packSize: string;
  uom: string;
}

export interface Vehicle {
  truckId: number;
  truckNo: string;
  capacity: number;
  status: 'Available' | 'Assigned' | 'Maintenance';
  depotId: number;
}

export interface LoadRequest {
  requestId: number;
  lsrId: number;
  defaultTruckId: number;
  selectedTruckId: number;
  journeyDate: string;
  bufferAdjustment: number;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected';
  submittedTimestamp?: string;
}

export interface LoadRequestLineItem {
  lineId: number;
  requestId: number;
  skuId: number;
  brand: string;
  productName: string;
  outletId?: number;
  orderType: 'Recommended' | 'PreOrder' | 'POSM' | 'PSR';
  requestedQty: number;
  approvedQty: number;
  shippedQty: number;
}

export interface ApprovalView {
  depotId: number;
  lsrId: number;
  customerId: number;
  skuId: number;
  brand: string;
  productName: string;
  requestedQty: number;
  approvedQty: number;
  truckId: number;
  capacityUtilization: number;
}

export interface WarehouseStock {
  skuId: number;
  warehouseId: number;
  availableQty: number;
  reservedQty: number;
  updatedOn: string;
}

export interface LoadingLog {
  logId: number;
  assignmentId: number;
  skuId: number;
  loadedQty: number;
  loadingStart: string;
  loadingEnd: string;
  departureTime: string;
  remarks: string;
  discrepancyReason?: string;
}

export interface DiscrepancyReason {
  reasonId: number;
  reasonDescription: string;
}

export interface TruckAssignment {
  assignmentId: number;
  requestId: number;
  truckId: number;
  driverId: number;
  helperId: number;
  capacity: number;
  utilizationPct: number;
}

export interface Notification {
  notificationId: number;
  userId: number;
  message: string;
  status: 'Read' | 'Unread';
  createdOn: string;
}