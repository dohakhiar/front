export class Ticket {
  constructor(
    public id: number,
    public number: string,
    public branchId: number,
    public serviceId: number,
    public employeeId?: number,
    public createdAt: Date = new Date(),
    public calledAt?: Date,
    public servedAt?: Date,
    public completedAt?: Date,
    public status: 'waiting' | 'called' | 'serving' | 'completed' | 'cancelled' = 'waiting'
  ) {}

  get waitingTime(): number {
    if (this.calledAt) {
      return (this.calledAt.getTime() - this.createdAt.getTime()) / 60000;
    }
    if (this.status === 'waiting') {
      return (new Date().getTime() - this.createdAt.getTime()) / 60000;
    }
    return 0;
  }

  get serviceTime(): number {
    if (this.completedAt && this.servedAt) {
      return (this.completedAt.getTime() - this.servedAt.getTime()) / 60000;
    }
    return 0;
  }
}
