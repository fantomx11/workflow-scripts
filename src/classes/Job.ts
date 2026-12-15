export interface JobData {
  jobNumber: string;
  customer?: string;
  estimator?: string;
  division?: string;
  url?: string;
  xactId?: string;
  supervisor?: string;
  // Allows raw estimate objects or scraped payloads to pass through safely
  [key: string]: any;
}

export class Job {
  static instances: Map<string, Job> = new Map();

  jobNumber: string;
  customer: string;
  estimator: string;
  division: string;
  url: string;
  xactId?: string;
  supervisor: string;
  [key: string]: any;

  constructor(data: JobData) {
    this.jobNumber = data.jobNumber;
    this.customer = data.customer || "";
    this.estimator = data.estimator || "";
    this.division = data.division || "";
    this.url = data.url || "#";
    this.xactId = data.xactId;
    this.supervisor = data.supervisor || "";

    const knownKeys = new Set([
      "jobNumber",
      "customer",
      "estimator",
      "division",
      "url",
      "xactId",
      "supervisor",
    ]);

    for (const [key, value] of Object.entries(data)) {
      if (!knownKeys.has(key) && value !== undefined) {
        this[key] = value;
      }
    }

    Job.instances.set(this.jobNumber, this);
  }

  static getOrCreate(data: JobData, overwrite?: boolean): Job {
    let job = Job.instances.get(data.jobNumber);

    if (!job || overwrite) {
      job = new Job(data);
    } else {
      if ((!job.url || job.url === "#") && data.url) {
        job.url = data.url;
      }
      if (!job.xactId && data.xactId) {
        job.xactId = data.xactId;
      }

      const knownKeys = new Set([
        "jobNumber",
        "customer",
        "estimator",
        "division",
        "url",
        "xactId",
        "supervisor",
      ]);

      for (const [key, value] of Object.entries(data)) {
        if (!knownKeys.has(key) && value !== undefined && job[key] === undefined) {
          job[key] = value;
        }
      }
    }
    return job;
  }
}