export class KPI {
  constructor(
    public label: string,
    public value: number,
    public unit: string,
    public trend?: number,
    public color?: string,
    public icon?: string
  ) {}
}

export class BranchKPI extends KPI {
  constructor(
    public branchId: number,
    public branchName: string,
    label: string,
    value: number,
    unit: string,
    trend?: number,
    color?: string,
    icon?: string
  ) {
    super(label, value, unit, trend, color, icon);
  }
}
