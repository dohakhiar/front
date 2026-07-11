export class Employee {
  constructor(
    public id: number,
    public name: string,
    public branchId: number,
    public position: string,
    public hireDate: Date,
    public isActive: boolean = true
  ) {}
}

export class EmployeePerformance extends Employee {
  constructor(
    id: number,
    name: string,
    branchId: number,
    position: string,
    hireDate: Date,
    public ticketsServed: number,
    public avgServiceTime: number,
    public satisfaction: number,
    isActive: boolean = true
  ) {
    super(id, name, branchId, position, hireDate, isActive);
  }
}
