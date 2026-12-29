// src/classes/ReportJob.ts

// Update these priorities to match your Google Sheet's "Status" tab
export const STATUS_PRIORITIES: Record<string, number> = {
  'Accounts Receivable': 1,
  'Invoice Pending': 2,
  'Completed without Paperwork': 3,
  'Work In Progress': 4,
  'Estimate Pending': 5,
};

export class ReportJob {
  static list: ReportJob[] = [];

  jobNumber = '';
  customer = '';
  jobStatus = '';
  insuranceCarrier = '';
  referredBy = '';
  tags = '';
  estimator = '';
  supervisor = '';
  invoicedSubtotal = 0;
  balanceOwing = 0;
  dateEstimateApproved: Date | null = null;
  dateOfCos: Date | null = null;
  [key: string]: any;

  static init() {
    this.list = [];
  }

  static getJobsFor(reporter: string): ReportJob[] {
    return this.list
      .filter((job) => job.reporter === reporter)
      .sort((a, b) => {
        if (a.statusLevel !== b.statusLevel) return a.statusLevel - b.statusLevel;
        return a.customer.localeCompare(b.customer);
      });
  }

  static getReporterList(): string[] {
    return [...new Set(this.list.map((job) => job.reporter))];
  }

  constructor(data: Record<string, any>) {
    Object.assign(this, data);
    ReportJob.list.push(this);
  }

  get reporter(): string {
    if (this.tags.toLocaleUpperCase().includes('LITIGATION')) {
      return 'Litigation';
    } else if (
      this.jobStatus === 'Accounts Receivable' ||
      this.jobStatus === 'Invoice Pending' ||
      this.jobStatus === 'Completed without Paperwork'
    ) {
      return 'Accounts Receivable';
    } else if (this.dateEstimateApproved === null && this.estimator !== '') {
      return this.estimator;
    } else if (this.supervisor !== '') {
      return this.supervisor;
    } else {
      return this.estimator || 'Unknown';
    }
  }

  get sortSection(): number {
    if (this.reporter === 'Litigation') return 0;
    if (this.reporter === 'Accounts Receivable') return 1;
    if (this.reporter === this.supervisor) return 2;
    return 3;
  }

  get isComplete(): boolean {
    return this.dateOfCos !== null;
  }

  get isPaidInFull(): boolean {
    return this.invoicedSubtotal > 0 && this.balanceOwing <= 0;
  }

  get statusLevel(): number {
    return STATUS_PRIORITIES[this.jobStatus] ?? 99;
  }
}

export class ReportGroup {
  static list: ReportGroup[] = [];
  reporter: string;

  static init() {
    this.list = [];
  }

  static createAll() {
    ReportJob.getReporterList()
      .sort((a, b) => a.localeCompare(b))
      .forEach((reporter) => new ReportGroup(reporter));
  }

  constructor(reporter: string) {
    this.reporter = reporter;
    ReportGroup.list.push(this);
  }

  get jobs(): ReportJob[] {
    return ReportJob.getJobsFor(this.reporter);
  }

  get owing(): number {
    return this.jobs.reduce((sum, j) => sum + j.balanceOwing, 0);
  }

  get invoiced(): number {
    return this.jobs.reduce((sum, j) => sum + j.invoicedSubtotal, 0);
  }

  get sortSection(): number {
    return Math.max(...this.jobs.map((j) => j.sortSection));
  }
}