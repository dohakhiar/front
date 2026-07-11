// ========== INTERFACES PRINCIPALES ==========

export interface ExecutiveOverview {
  totalTickets: number;
  servedCustomers: number;
  avgWaitingTime: number;
  avgServiceTime: number;
  activeEmployees: number;
  serviceLevel: number;
  timestamp?: Date;
}

export interface EmployeeData {
  id: number;
  employeeName: string;
  totalTickets: number;
  avgServiceTime: number;
  servedByEmployee: number;
  servedByManager: number;
  satisfaction?: number;
  trend?: number;
}

export interface BranchData {
  id: number;
  branchName: string;
  branchNameAr?: string;
  branchNameFr?: string;
  totalTickets: number;
  avgWaitingTime: number;
  avgServiceTime: number;
  servedCustomers: number;
  serviceLevel: number;
  trend?: number;
}

export interface WaitingTimeData {
  avgWaitingTime: number;
  waitingWithinTarget: number;
  waitingExceededTarget: number;
  byBranch: WaitingTimeByBranch[];
  byService: WaitingTimeByService[];
}

export interface WaitingTimeByBranch {
  branchName: string;
  avgWaitingTime: number;
  ticketCount: number;
}

export interface WaitingTimeByService {
  serviceName: string;
  avgWaitingTime: number;
  ticketCount: number;
}

export interface Alert {
  id: number;
  type: 'warning' | 'critical' | 'info';
  message: string;
  ticketNumber?: string;
  branchName?: string;
  serviceName?: string;
  waitingMinutes?: number;
  timestamp: Date;
  isRead?: boolean;
}

export interface DashboardSummary {
  executiveOverview: ExecutiveOverview;
  employeePerformance: EmployeeData[];
  branchPerformance: BranchData[];
  waitingTimeAnalysis: WaitingTimeData;
  alerts: Alert[];
  lastUpdate: Date;
}
