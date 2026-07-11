export interface Alert {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  branchCode: string;
}

export class AlertModel implements Alert {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  branchCode: string;

  constructor(data: any) {
    this.id = data.id;
    this.title = data.title;
    this.message = data.message;
    this.type = data.type || 'info';
    this.isRead = data.isRead || false;
    this.createdAt = data.createdAt || data.creationTime;
    this.branchCode = data.branchCode;
  }

  get waitingMinutes(): number {
    return 0; // Calculate from waiting time if available
  }

  get branchName(): string {
    return this.branchCode || 'Unknown';
  }

  get serviceName(): string {
    return 'Service'; // Will be populated from API
  }

  get acknowledged(): boolean {
    return this.isRead;
  }

  get creationTime(): string {
    return this.createdAt;
  }

  get ticketNumber(): string {
    return 'TKT-' + this.id;
  }
}
