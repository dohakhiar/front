export class Branch {
  constructor(
    public id: number,
    public name: string,
    public code: string,
    public region: string,
    public city: string,
    public isActive: boolean = true
  ) {}
}

export class BranchPerformance extends Branch {
  constructor(
    id: number,
    name: string,
    code: string,
    region: string,
    city: string,
    public ticketsServed: number,
    public ticketsWaiting: number,
    public totalTickets?: number,
    public employees?: number,
    public serviceLevel?: number,
    isActive: boolean = true
  ) {
    super(id, name, code, region, city, isActive);
    this.totalTickets = totalTickets || ticketsServed + ticketsWaiting;
  }
}
